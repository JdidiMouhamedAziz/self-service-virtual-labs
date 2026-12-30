
from rest_framework.permissions import BasePermission


class CanAccessLab(BasePermission):
    """
    Controls access to labs according to the user's role.

    USER:
        Can access only their own labs.

    ADMIN:
        Can access labs belonging to users assigned to them.

    SUPER_ADMIN:
        Can access all labs.
    """

    message = "You do not have permission to access this lab."

    def has_permission(self, request, view):
        user = request.user

        return (
            user.is_authenticated
            and user.is_active
            and user.role in ("USER", "ADMIN", "SUPER_ADMIN")
        )

    def has_object_permission(self, request, view, obj):
        user = request.user

        if user.role == "SUPER_ADMIN":
            return True

        if user.role == "ADMIN":
            return (
                obj.owner_id == user.id
                or obj.owner.managed_by_id == user.id
            )

        if user.role == "USER":
            return obj.owner_id == user.id

        return False
