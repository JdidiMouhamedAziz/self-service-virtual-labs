
from rest_framework.routers import DefaultRouter
from .views import LabCategoryViewSet, LabTemplateViewSet

router = DefaultRouter()

router.register(
    r'categories',
    LabCategoryViewSet,
    basename='category'
)

router.register(
    r'templates',
    LabTemplateViewSet,
    basename='template'
)

urlpatterns = router.urls
