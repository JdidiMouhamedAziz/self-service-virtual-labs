
from django.db.models import Q
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.generics import CreateAPIView

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from .models import Quota, RoleQuota, User

from .permissions import (
    IsSuperAdmin,
    IsAdmin,
)

from .serializers import (
    AdminCreateSerializer,
    AdminUpdateSerializer,
    ChangePasswordSerializer,
    ManagedUserUpdateSerializer,
    RoleQuotaSerializer,
    UserQuotaSerializer,
    UserRoleUpdateSerializer,
    UserStatusSerializer,
    ManagedUserSerializer,
    AssignUserSerializer,
    UserRegistrationSerializer,
    CustomTokenObtainPairSerializer,
    LogoutSerializer,
)


class LoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class RefreshTokenView(TokenRefreshView):
    pass


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        return Response(
            {"message": "Logout successful."},
            status=status.HTTP_200_OK
        )


class RegisterView(CreateAPIView):
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]


class AssignUserView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def patch(self, request, user_id):
        user = get_object_or_404(
            User,
            id=user_id,
            role=User.Role.USER
        )

        serializer = AssignUserSerializer(
            data=request.data,
            context={"user": user}
        )

        serializer.is_valid(raise_exception=True)

        user.managed_by = serializer.validated_data["admin"]
        user.save(update_fields=["managed_by"])

        return Response(
            {
                "message": "User assigned successfully.",
                "user_id": str(user.id),
                "admin_id": str(user.managed_by.id),
                "is_active": user.is_active
            },
            status=status.HTTP_200_OK
        )


class UserStatusView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def patch(self, request, user_id):
        user = get_object_or_404(
            User,
            id=user_id,
            role=User.Role.USER
        )

        serializer = UserStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user.is_active = serializer.validated_data["is_active"]
        user.save(update_fields=["is_active"])

        return Response(
            {
                "message": "User status updated successfully.",
                "user_id": str(user.id),
                "is_active": user.is_active
            },
            status=status.HTTP_200_OK
        )


class ManagedUsersView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        users = User.objects.filter(
            role=User.Role.USER,
            managed_by=request.user
        ).order_by("email")

        serializer = ManagedUserSerializer(users, many=True)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )



class ManagedUserStatusView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def patch(self, request, user_id):
        user = get_object_or_404(
            User,
            id=user_id,
            role=User.Role.USER,
            managed_by=request.user
        )

        serializer = UserStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user.is_active = serializer.validated_data["is_active"]
        user.save(update_fields=["is_active"])

        return Response(
            {
                "message": "User status updated successfully.",
                "email": user.email,
                "is_active": user.is_active
            },
            status=status.HTTP_200_OK
        )



class ManagedUserDetailView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request, user_id):
        user = get_object_or_404(
            User,
            id=user_id,
            role=User.Role.USER,
            managed_by=request.user
        )

        serializer = ManagedUserSerializer(user)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )



class ManagedUserCreateView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)

        serializer.is_valid(raise_exception=True)

        user = serializer.save()
        user.managed_by = request.user
        user.save(update_fields=["managed_by"])

        return Response(
            {
                "message": "User created successfully.",
                "id": str(user.id),
                "email": user.email,
                "role": user.role,
                "is_active": user.is_active
            },
            status=status.HTTP_201_CREATED
        )



class ManagedUserUpdateView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def patch(self, request, user_id):
        user = get_object_or_404(
            User,
            id=user_id,
            role=User.Role.USER,
            managed_by=request.user
        )

        serializer = ManagedUserUpdateSerializer(
            user,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {
                "message": "User updated successfully.",
                "id": str(user.id),
                "email": user.email
            },
            status=status.HTTP_200_OK
        )



class ManagedUserDeleteView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def delete(self, request, user_id):
        user = get_object_or_404(
            User,
            id=user_id,
            role=User.Role.USER,
            managed_by=request.user
        )

        email = user.email
        user.delete()

        return Response(
            {
                "message": "User deleted successfully.",
                "email": email
            },
            status=status.HTTP_200_OK
        )


class AllUsersView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        users = User.objects.all().order_by("email")

        serializer = ManagedUserSerializer(users, many=True)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )


class AdminCreateView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def post(self, request):
        serializer = AdminCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        admin = serializer.save()

        return Response(
            {
                "message": "Admin created successfully.",
                "id": str(admin.id),
                "email": admin.email,
                "role": admin.role,
                "is_active": admin.is_active
            },
            status=status.HTTP_201_CREATED
        )

class AdminUpdateView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def patch(self, request, admin_id):
        admin = get_object_or_404(
            User,
            id=admin_id,
            role=User.Role.ADMIN
        )

        serializer = AdminUpdateSerializer(
            admin,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {
                "message": "Admin updated successfully.",
                "id": str(admin.id),
                "email": admin.email,
                "role": admin.role,
                "is_active": admin.is_active
            },
            status=status.HTTP_200_OK
        )

class AdminDeleteView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def delete(self, request, admin_id):
        admin = get_object_or_404(
            User,
            id=admin_id,
            role=User.Role.ADMIN
        )

        email = admin.email
        admin.delete()

        return Response(
            {
                "message": "Admin deleted successfully.",
                "email": email
            },
            status=status.HTTP_200_OK
        )

class UserRoleUpdateView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def patch(self, request, user_id):
        user = get_object_or_404(User, id=user_id)

        serializer = UserRoleUpdateSerializer(
            user,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)

        new_role = serializer.validated_data["role"]

        user.role = new_role

        # Only regular users can be managed by an Admin.
        if new_role != User.Role.USER:
            user.managed_by = None

        user.save()

        return Response(
            {
                "message": "User role updated successfully.",
                "id": str(user.id),
                "email": user.email,
                "role": user.role
            },
            status=status.HTTP_200_OK
        )


class RoleQuotaView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        quotas = RoleQuota.objects.all().order_by("role")
        serializer = RoleQuotaSerializer(quotas, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)

    def patch(self, request, role):
        quota = get_object_or_404(RoleQuota, role=role)

        serializer = RoleQuotaSerializer(
            quota,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {
                "message": "Role quota updated successfully.",
                "role": quota.role,
                "max_labs": quota.max_labs,
                "max_cpu": quota.max_cpu,
                "max_ram": quota.max_ram
            },
            status=status.HTTP_200_OK
        )


class UserQuotaView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get_or_create_user_quota(self, user):
        role_quota = RoleQuota.objects.filter(
            role=user.role
        ).first()

        defaults = {}

        if role_quota:
            defaults = {
                "max_labs": role_quota.max_labs,
                "max_cpu": role_quota.max_cpu,
                "max_ram": role_quota.max_ram,
            }

        quota, created = Quota.objects.get_or_create(
            user=user,
            defaults=defaults
        )

        return quota

    def get(self, request, user_id):
        user = get_object_or_404(User, id=user_id)

        quota = self.get_or_create_user_quota(user)

        serializer = UserQuotaSerializer(quota)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    def patch(self, request, user_id):
        user = get_object_or_404(User, id=user_id)

        quota = self.get_or_create_user_quota(user)

        serializer = UserQuotaSerializer(
            quota,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {
                "message": "User quota updated successfully.",
                "user_id": str(user.id),
                "max_labs": serializer.data["max_labs"],
                "max_cpu": serializer.data["max_cpu"],
                "max_ram": serializer.data["max_ram"]
            },
            status=status.HTTP_200_OK
        )

class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data,
            context={"request": request}
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {"message": "Password changed successfully."},
            status=status.HTTP_200_OK
        )

class UserSearchView(APIView):
    permission_classes = [IsAuthenticated, IsSuperAdmin]

    def get(self, request):
        users = User.objects.all()

        search = request.query_params.get("search")
        user_id = request.query_params.get("id")
        email = request.query_params.get("email")
        role = request.query_params.get("role")
        is_active = request.query_params.get("is_active")

        # General search: name, email or UUID
        if search:
            filters = (
                Q(first_name__icontains=search) |
                Q(last_name__icontains=search) |
                Q(email__icontains=search)
            )

            try:
                filters |= Q(id=search)
            except (ValueError, TypeError):
                pass

            users = users.filter(filters)

        # Specific filters
        if user_id:
            users = users.filter(id=user_id)

        if email:
            users = users.filter(email__icontains=email)

        if role:
            users = users.filter(role=role.upper())

        if is_active is not None:
            if is_active.lower() not in ["true", "false"]:
                return Response(
                    {"error": "is_active must be true or false."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            users = users.filter(
                is_active=is_active.lower() == "true"
            )

        users = users.order_by("email")

        serializer = ManagedUserSerializer(users, many=True)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )