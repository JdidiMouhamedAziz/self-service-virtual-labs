from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from accounts.models import User
from labs.models import Lab

from .models import LabCategory, LabTemplate


class CatalogApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            "user@example.com", "test-password", role=User.Role.USER
        )
        self.admin = User.objects.create_user(
            "admin@example.com", "test-password", role=User.Role.ADMIN
        )
        self.super_admin = User.objects.create_user(
            "super@example.com", "test-password", role=User.Role.SUPER_ADMIN
        )
        self.category = LabCategory.objects.create(name="Linux")
        self.active_template = LabTemplate.objects.create(
            name="Active", category=self.category, image_name="linux:latest"
        )
        self.inactive_template = LabTemplate.objects.create(
            name="Inactive", category=self.category, is_active=False
        )

    def authenticate_as(self, user):
        token = RefreshToken.for_user(user).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_catalog_requires_a_valid_token(self):
        response = self.client.get(reverse("template-list"))
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.credentials(HTTP_AUTHORIZATION="Bearer invalid-token")
        response = self.client.get(reverse("template-list"))
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_accepts_email_and_password(self):
        response = self.client.post(
            reverse("token_obtain_pair"),
            {"email": "user@example.com", "password": "test-password"},
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

        response = self.client.post(
            reverse("token_obtain_pair"),
            {"email": "user@example.com", "password": "wrong-password"},
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_regular_user_can_only_read_active_catalog_entries(self):
        self.authenticate_as(self.user)

        response = self.client.get(reverse("template-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item["name"] for item in response.data], ["Active"])

        response = self.client.get(
            reverse("template-detail", args=[self.inactive_template.pk])
        )
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

        response = self.client.get(reverse("category-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

        response = self.client.get(
            reverse("template-list"), {"search": "linux"}
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item["name"] for item in response.data], ["Active"])

        response = self.client.post(
            reverse("category-list"), {"name": "Unauthorized"}
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        response = self.client.patch(
            reverse("template-detail", args=[self.active_template.pk]),
            {"is_active": False},
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        response = self.client.delete(
            reverse("category-detail", args=[self.category.pk])
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_and_super_admin_can_crud_categories_and_templates(self):
        for index, actor in enumerate((self.admin, self.super_admin)):
            self.authenticate_as(actor)
            suffix = str(index)

            response = self.client.get(
                reverse("template-detail", args=[self.inactive_template.pk])
            )
            self.assertEqual(response.status_code, status.HTTP_200_OK)

            response = self.client.post(
                reverse("category-list"), {"name": f"New category {suffix}"}
            )
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
            category_id = response.data["id"]

            response = self.client.get(
                reverse("category-detail", args=[category_id])
            )
            self.assertEqual(response.status_code, status.HTTP_200_OK)

            response = self.client.patch(
                reverse("category-detail", args=[category_id]),
                {"description": "Updated"},
            )
            self.assertEqual(response.status_code, status.HTTP_200_OK)

            response = self.client.delete(
                reverse("category-detail", args=[category_id])
            )
            self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

            response = self.client.post(
                reverse("template-list"),
                {
                    "name": f"New template {suffix}",
                    "category": str(self.category.pk),
                    "provider": "PROXMOX",
                    "image_name": "debian:latest",
                    "is_active": True,
                },
            )
            self.assertEqual(response.status_code, status.HTTP_201_CREATED)
            template_id = response.data["id"]

            response = self.client.get(
                reverse("template-detail", args=[template_id])
            )
            self.assertEqual(response.status_code, status.HTTP_200_OK)
            self.assertEqual(response.data["provider"], "PROXMOX")

            response = self.client.patch(
                reverse("template-detail", args=[template_id]),
                {"is_active": False},
            )
            self.assertEqual(response.status_code, status.HTTP_200_OK)
            self.assertFalse(response.data["is_active"])

            response = self.client.patch(
                reverse("template-detail", args=[template_id]),
                {"is_active": True},
            )
            self.assertEqual(response.status_code, status.HTTP_200_OK)
            self.assertTrue(response.data["is_active"])

            response = self.client.delete(
                reverse("template-detail", args=[template_id])
            )
            self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

    def test_deleting_referenced_catalog_items_returns_conflict(self):
        self.authenticate_as(self.admin)
        Lab.objects.create(
            owner=self.user, template=self.active_template, name="Running lab"
        )

        response = self.client.delete(
            reverse("template-detail", args=[self.active_template.pk])
        )
        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)

        response = self.client.delete(
            reverse("category-detail", args=[self.category.pk])
        )
        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
