from django.db.models import ProtectedError
from rest_framework import filters, status, viewsets
from rest_framework.response import Response

from .models import LabCategory, LabTemplate
from .permissions import IsAdminOrReadOnly
from .serializers import LabCategorySerializer, LabTemplateSerializer


class CatalogViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [filters.SearchFilter]

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "Élément utilisé ailleurs : suppression impossible."},
                status=status.HTTP_409_CONFLICT,
            )


class LabCategoryViewSet(CatalogViewSet):
    queryset = LabCategory.objects.all().order_by("name")
    serializer_class = LabCategorySerializer
    search_fields = ["name", "description"]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role == "USER":
            queryset = queryset.filter(templates__is_active=True).distinct()
        return queryset


class LabTemplateViewSet(CatalogViewSet):
    queryset = LabTemplate.objects.select_related("category").order_by("name")
    serializer_class = LabTemplateSerializer
    search_fields = ["name", "description", "category__name"]

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role == "USER":
            queryset = queryset.filter(is_active=True)
        return queryset