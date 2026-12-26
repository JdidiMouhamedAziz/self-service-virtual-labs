from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.generics import CreateAPIView
from .serializers import UserStatusSerializer

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from .models import User
from .permissions import IsSuperAdmin
from .serializers import (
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