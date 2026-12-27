from rest_framework.permissions import SAFE_METHODS, BasePermission

ADMIN_ROLES = ("ADMIN", "SUPER_ADMIN")


class IsAdminOrReadOnly(BasePermission):
    """Regular users can read the catalog; admins can manage it."""

    message = "Seul un Admin ou Super Admin peut modifier le catalogue."

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        role = request.user.role
        if role in ADMIN_ROLES:
            return True
        return role == "USER" and request.method in SAFE_METHODS