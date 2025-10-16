# pet_rescue_app/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserRegistrationView, UserDetailView,
    PetViewSet, PetRequestAPIView, NotificationsListAPIView, PetCompositeDetailView
)
from .views import FeedbackCreateAPIView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

router = DefaultRouter()
router.register(r'pets', PetViewSet, basename='pet')

urlpatterns = [
    path('', include(router.urls)),

    # Auth / registration
    path('auth/register/', UserRegistrationView.as_view(), name='register'),
    path('auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Protected endpoints
    path('user-details/', UserDetailView.as_view(), name='user-details'),

    # Composite endpoints
    path('pet/pet-request-form/', PetRequestAPIView.as_view(), name='pet-request-form'),
    path('pet/<int:pk>/details/', PetCompositeDetailView.as_view(), name='pet-details'),

    # Admin notifications
    path('admin/notifications/', NotificationsListAPIView.as_view(), name='admin-notifications'),
    # Feedback
    path('feedback/', FeedbackCreateAPIView.as_view(), name='feedback'),
]
