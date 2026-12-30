from django.db.models import Q
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Lab, LabEvent
from .permissions import CanAccessLab
from .serializers import (
    LabSerializer,
    LabCreateSerializer,
    LabUpdateSerializer,
    LabEventSerializer,
)


# ==========================================
# Shared queryset and access control
# ==========================================

class LabQuerySetMixin:

    def get_queryset(self):
        user = self.request.user

        queryset = Lab.objects.select_related(
            "owner",
            "template",
            "resources",
            "storage",
        ).prefetch_related(
            "events"
        ).order_by("-created_at")

        if user.role == "SUPER_ADMIN":
            return queryset

        if user.role == "ADMIN":
            return queryset.filter(
                Q(owner=user) | Q(owner__managed_by=user)
            ).distinct()

        return queryset.filter(owner=user)

    def filter_queryset(self, queryset):
        """
        Supports filtering by status, template and owner email,
        and searching by lab name.
        """

        status_value = self.request.query_params.get("status")
        template_id = self.request.query_params.get("template")
        owner_email = self.request.query_params.get("owner")
        search = self.request.query_params.get("search")

        if status_value:
            queryset = queryset.filter(status=status_value.upper())

        if template_id:
            queryset = queryset.filter(template_id=template_id)

        if owner_email:
            queryset = queryset.filter(owner__email__icontains=owner_email)

        if search:
            queryset = queryset.filter(name__icontains=search)

        return queryset


# ==========================================
# List and create labs
# ==========================================

class LabListCreateView(
    LabQuerySetMixin,
    generics.ListCreateAPIView
):

    permission_classes = [IsAuthenticated, CanAccessLab]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return LabCreateSerializer

        return LabSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        lab = serializer.save()

        response_serializer = LabSerializer(
            lab,
            context=self.get_serializer_context()
        )

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED
        )


# ==========================================
# Retrieve, update and delete a lab
# ==========================================

class LabDetailView(
    LabQuerySetMixin,
    generics.RetrieveUpdateDestroyAPIView
):

    permission_classes = [IsAuthenticated, CanAccessLab]

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return LabUpdateSerializer

        return LabSerializer

    def perform_destroy(self, instance):
        # Save a DELETE event before deleting the lab.
        LabEvent.objects.create(
            lab=instance,
            event_type=LabEvent.EventType.DELETE,
            description="Lab deleted."
        )

        # The event is preserved because its FK uses SET_NULL.
        instance.delete()


# ==========================================
# Shared lab action view
# ==========================================

class LabActionView(APIView):

    permission_classes = [IsAuthenticated, CanAccessLab]

    def get_lab(self, request, pk):
        lab = get_object_or_404(
            Lab.objects.select_related("owner", "template"),
            pk=pk
        )

        self.check_object_permissions(request, lab)

        return lab


# ==========================================
# Start a lab (database status only)
# ==========================================

class LabStartView(LabActionView):

    def post(self, request, pk):

        lab = self.get_lab(request, pk)

        if lab.status == Lab.Status.RUNNING:
            return Response(
                {"detail": "Lab is already running."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if lab.status == Lab.Status.ERROR:
            return Response(
                {"detail": "Cannot start a lab in ERROR status."},
                status=status.HTTP_400_BAD_REQUEST
            )

        lab.status = Lab.Status.RUNNING
        lab.save(update_fields=["status", "updated_at"])

        LabEvent.objects.create(
            lab=lab,
            event_type=LabEvent.EventType.START,
            description="Lab status changed to RUNNING."
        )

        return Response(
            LabSerializer(lab).data,
            status=status.HTTP_200_OK
        )


# ==========================================
# Stop a lab (database status only)
# ==========================================

class LabStopView(LabActionView):

    def post(self, request, pk):

        lab = self.get_lab(request, pk)

        if lab.status != Lab.Status.RUNNING:
            return Response(
                {"detail": "Only a running lab can be stopped."},
                status=status.HTTP_400_BAD_REQUEST
            )

        lab.status = Lab.Status.STOPPED
        lab.save(update_fields=["status", "updated_at"])

        LabEvent.objects.create(
            lab=lab,
            event_type=LabEvent.EventType.STOP,
            description="Lab status changed to STOPPED."
        )

        return Response(
            LabSerializer(lab).data,
            status=status.HTTP_200_OK
        )


# ==========================================
# Retrieve lab event history
# ==========================================

class LabEventListView(LabActionView):

    def get(self, request, pk):

        lab = self.get_lab(request, pk)

        events = LabEvent.objects.filter(
            lab=lab
        ).order_by("-created_at")

        serializer = LabEventSerializer(events, many=True)

        return Response(serializer.data)