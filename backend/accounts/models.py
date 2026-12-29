
import uuid

from django.db import models
from django.contrib.auth.models import (
    AbstractBaseUser,
    PermissionsMixin,
    BaseUserManager,
)
from django.db.models.signals import post_save
from django.dispatch import receiver


class UserManager(BaseUserManager):

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")

        email = self.normalize_email(email)

        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)

        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        extra_fields.setdefault("role", User.Role.SUPER_ADMIN)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True")

        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True")

        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):

    class Role(models.TextChoices):
        USER = "USER", "Regular User"
        ADMIN = "ADMIN", "Administrator"
        SUPER_ADMIN = "SUPER_ADMIN", "Super Administrator"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    email = models.EmailField(
        unique=True,
        max_length=255
    )

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.USER
    )
    first_name = models.CharField(
    max_length=150,
    blank=True
    )

    last_name = models.CharField(
        max_length=150,
        blank=True
    )

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    managed_by = models.ForeignKey(
    "self",
    on_delete=models.SET_NULL,
    null=True,
    blank=True,
    related_name="managed_users",
    limit_choices_to={"role": "ADMIN"}
)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    def __str__(self):
        return self.email


class Quota(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="quota"
    )

    max_labs = models.PositiveIntegerField(default=3)
    max_cpu = models.PositiveIntegerField(default=2)
    max_ram = models.PositiveIntegerField(default=4096)

    def __str__(self):
        return f"Quota for {self.user.email}"

class RoleQuota(models.Model):

    class Role(models.TextChoices):
        USER = "USER", "Regular User"
        ADMIN = "ADMIN", "Administrator"
        SUPER_ADMIN = "SUPER_ADMIN", "Super Administrator"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        unique=True
    )

    max_labs = models.PositiveIntegerField(default=3)
    max_cpu = models.PositiveIntegerField(default=2)
    max_ram = models.PositiveIntegerField(default=4096)

    def __str__(self):
        return f"Default quota for {self.role}"

@receiver(post_save, sender=User)
def create_user_quota(sender, instance, created, **kwargs):

    if created:
        role_quota = RoleQuota.objects.filter(
            role=instance.role
        ).first()

        if role_quota:
            Quota.objects.get_or_create(
                user=instance,
                defaults={
                    "max_labs": role_quota.max_labs,
                    "max_cpu": role_quota.max_cpu,
                    "max_ram": role_quota.max_ram
                }
            )