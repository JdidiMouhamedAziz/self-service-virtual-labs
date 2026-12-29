from django.urls import path

from .views import (
    AdminCreateView,
    AdminDeleteView,
    AdminUpdateView,
    AllUsersView,
    ChangePasswordView,
    LoginView,
    ManagedUserCreateView,
    ManagedUserDeleteView,
    ManagedUserDetailView,
    ManagedUserStatusView,
    ManagedUserUpdateView,
    RefreshTokenView,
    LogoutView,
    RegisterView,
    AssignUserView,
    RoleQuotaView,
    UserQuotaView,
    UserRoleUpdateView,
    UserSearchView,
    UserStatusView,
    ManagedUsersView,
)


urlpatterns = [
    path("login/", LoginView.as_view(), name="login"),
    path("refresh/", RefreshTokenView.as_view(), name="token_refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("register/", RegisterView.as_view(), name="register"),
    path(
        "users/<uuid:user_id>/assign-admin/",
        AssignUserView.as_view(),
        name="assign-user-admin",
    ),
    path(
    "users/<uuid:user_id>/status/",
    UserStatusView.as_view(),
    name="user-status",
    ),
    path(
    "managed-users/",
    ManagedUsersView.as_view(),
    name="managed-users",
    ),
    path(
    "managed-users/<uuid:user_id>/status/",
    ManagedUserStatusView.as_view(),
    name="managed-user-status"
    ),
    path(
    "managed-users/<uuid:user_id>/",
    ManagedUserDetailView.as_view(),
    name="managed-user-detail"
    ),
    path(
    "managed-users/create/",
    ManagedUserCreateView.as_view(),
    name="managed-user-create"
    ),
    path(
    "managed-users/<uuid:user_id>/update/",
    ManagedUserUpdateView.as_view(),
    name="managed-user-update"
    ),
    path(
    "managed-users/<uuid:user_id>/delete/",
    ManagedUserDeleteView.as_view(),
    name="managed-user-delete"
    ),
    path("all-users/", AllUsersView.as_view(), name="all-users"),
    path("admins/create/", AdminCreateView.as_view(), name="admin-create"),
    path(
    "admins/<uuid:admin_id>/update/",
    AdminUpdateView.as_view(),
    name="admin-update"
    ),
    path(
    "admins/<uuid:admin_id>/delete/",
    AdminDeleteView.as_view(),
    name="admin-delete"
    ),
    path(
    "users/<uuid:user_id>/role/",
    UserRoleUpdateView.as_view(),
    name="user-role-update"
    ),
    path("quotas/roles/", RoleQuotaView.as_view(), name="role-quotas"),
    path("quotas/roles/<str:role>/", RoleQuotaView.as_view(), name="role-quota-update"),
    path(
    "users/<uuid:user_id>/quota/",
    UserQuotaView.as_view(),
    name="user-quota"
    ),
    path(
    "change-password/",
    ChangePasswordView.as_view(),
    name="change-password"
    ),
    path(
        "users/search/",
        UserSearchView.as_view(),
        name="user-search"
    ),
]