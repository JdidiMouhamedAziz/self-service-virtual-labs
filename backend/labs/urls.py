from django.urls import path

from .views import (
    LabListCreateView,
    LabDetailView,
    LabStartView,
    LabStopView,
    LabEventListView,
)

urlpatterns = [
    # List and create
    path(
        "",
        LabListCreateView.as_view(),
        name="lab-list-create",
    ),

    # Start and stop
    path(
        "<uuid:pk>/start/",
        LabStartView.as_view(),
        name="lab-start",
    ),
    path(
        "<uuid:pk>/stop/",
        LabStopView.as_view(),
        name="lab-stop",
    ),

    # Lab event history
    path(
        "<uuid:pk>/events/",
        LabEventListView.as_view(),
        name="lab-events",
    ),

    # Retrieve, update and delete
    path(
        "<uuid:pk>/",
        LabDetailView.as_view(),
        name="lab-detail",
    ),
]