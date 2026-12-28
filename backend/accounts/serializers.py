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




from .models import Quota, RoleQuota, User


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )

    class Meta:
        model = User
        fields = ["email", "first_name", "last_name", "password"]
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

class ManagedUserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "role",
            "is_active"
        ]
        read_only_fields = fields



class ManagedUserUpdateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        required=False,
        min_length=8
    )

    class Meta:
        model = User
        fields = ["email", "first_name", "last_name", "password"]

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if password:
            instance.set_password(password)

        instance.save()
        return instance

class UserRoleUpdateSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = ["role"]

    def validate_role(self, value):
        if value not in User.Role.values:
            raise serializers.ValidationError("Invalid role.")
        return value

class AdminCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["email", "first_name", "last_name", "password"]

    def create(self, validated_data):
        return User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            role=User.Role.ADMIN,
            is_active=True,
            is_staff=False,
            managed_by=None
        )


class AdminUpdateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        required=False,
        min_length=8
    )

    class Meta:
        model = User
        fields = ["email", "first_name", "last_name", "password", "is_active"]
        extra_kwargs = {
            "email": {"required": False}
        }

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if password:
            instance.set_password(password)

        instance.save()
        return instance    


class RoleQuotaSerializer(serializers.ModelSerializer):

    class Meta:
        model = RoleQuota
        fields = [
            "id",
            "role",
            "max_labs",
            "max_cpu",
            "max_ram"
        ]
        read_only_fields = ["id", "role"]

class UserQuotaSerializer(serializers.ModelSerializer):

    class Meta:
        model = Quota
        fields = [
            "id",
            "user",
            "max_labs",
            "max_cpu",
            "max_ram"
        ]
        read_only_fields = ["id", "user"]

    def validate(self, attrs):
        for field in ["max_labs", "max_cpu", "max_ram"]:
            value = attrs.get(field)

            if value is not None and value <= 0:
                raise serializers.ValidationError({
                    field: "Value must be greater than zero."
                })

        return attrs

class ChangePasswordSerializer(serializers.Serializer):

    old_password = serializers.CharField(
        write_only=True
    )

    new_password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    def validate_old_password(self, value):
        user = self.context["request"].user

        if not user.check_password(value):
            raise serializers.ValidationError(
                "Current password is incorrect."
            )

        return value

    def save(self):
        user = self.context["request"].user

        user.set_password(
            self.validated_data["new_password"]
        )

        user.save(update_fields=["password"])

        return user