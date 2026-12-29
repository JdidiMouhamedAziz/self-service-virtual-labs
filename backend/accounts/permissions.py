from rest_framework.permissions import BasePermission


class IsSuperAdmin(BasePermission):
    message = "Only the Super Admin can perform this action."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == "SUPER_ADMIN"
            and request.user.is_active
        )


class IsAdmin(BasePermission):
    message = "Only an Admin can perform this action."

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == "ADMIN"
            and request.user.is_active
        )