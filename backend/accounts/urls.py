from django.urls import path

from .views import (
    LoginView,
    RefreshTokenView,
    LogoutView,
    RegisterView,
    AssignUserView,
    UserStatusView,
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
]