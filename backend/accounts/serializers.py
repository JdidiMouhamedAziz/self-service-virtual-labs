from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth.password_validation import validate_password


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["user_id"] = str(user.id)
        token["email"] = user.email
        token["role"] = user.role

        return token


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()

    def validate(self, attrs):
        from rest_framework_simplejwt.tokens import RefreshToken
        from rest_framework_simplejwt.exceptions import TokenError

        try:
            token = RefreshToken(attrs["refresh"])
            token.blacklist()
        except TokenError:
            raise serializers.ValidationError({
                "refresh": "Invalid or already blacklisted refresh token."
            })

        return attrs




from .models import User


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )

    class Meta:
        model = User
        fields = ["id", "email", "password"]
        read_only_fields = ["id"]

    def create(self, validated_data):
        return User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            role=User.Role.USER,
            is_active=False,
            managed_by=None
        )

class AssignUserSerializer(serializers.Serializer):
    admin_id = serializers.UUIDField()

    def validate_admin_id(self, value):
        try:
            admin = User.objects.get(
                id=value,
                role=User.Role.ADMIN,
                is_active=True
            )
        except User.DoesNotExist:
            raise serializers.ValidationError(
                "The selected Admin does not exist or is inactive."
            )

        return admin

    def validate(self, attrs):
        user = self.context["user"]

        if user.role != User.Role.USER:
            raise serializers.ValidationError(
                "Only regular users can be assigned to an Admin."
            )

        attrs["admin"] = attrs.pop("admin_id")
        return attrs

class UserStatusSerializer(serializers.Serializer):
    is_active = serializers.BooleanField()