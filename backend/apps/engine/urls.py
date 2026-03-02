from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import NarrativeViewSet, WorldBuilderViewSet

router = DefaultRouter()
router.register(r'worlds', WorldBuilderViewSet)
router.register(r'narrative', NarrativeViewSet, basename='narrative')

urlpatterns = [
    path('', include(router.urls)),
]