# pet_rescue_app/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserRegistrationView, UserDetailView,
    PetViewSet, PetRequestAPIView, NotificationsListAPIView, PetCompositeDetailView,
    UserNotificationsAPIView, NotificationDetailAPIView,
    FeedbackAPIView, FavouritesAPIView, FavouriteDetailAPIView,
    AdminDashboardAPIView, AdminReportStatusAPIView,
    ProfileUpdateAPIView, ProfileDetailAPIView, ProfileDeactivateAPIView, ChangePasswordAPIView,
    AdminUsersAPIView, AdminUserDetailAPIView, AdminReportsAPIView
)
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

router = DefaultRouter()
router.register(r'pets', PetViewSet, basename='pet')

urlpatterns = [
    # Auth / registration
    path('auth/register/', UserRegistrationView.as_view(), name='register'),
    path('auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Protected endpoints
    path('user-details/', UserDetailView.as_view(), name='user-details'),

    # Favourites (must come before router.urls to avoid conflicts)
    path('pets/favourites/', FavouritesAPIView.as_view(), name='favourites'),
    path('pets/favourites/<int:pk>/', FavouriteDetailAPIView.as_view(), name='favourite-detail'),

    # Composite endpoints
    path('pet/pet-request-form/', PetRequestAPIView.as_view(), name='pet-request-form'),
    path('pet/<int:pk>/details/', PetCompositeDetailView.as_view(), name='pet-details'),

    # Notifications
    path('notifications/', UserNotificationsAPIView.as_view(), name='notifications'),
    path('notifications/<int:pk>/', NotificationDetailAPIView.as_view(), name='notification-detail'),
    
    # Admin notifications
    path('admin/notifications/', NotificationsListAPIView.as_view(), name='admin-notifications'),
    
    # Feedback/Stories
    path('feedback/', FeedbackAPIView.as_view(), name='feedback'),
    
    # Admin Dashboard
    path('admin/dashboard/', AdminDashboardAPIView.as_view(), name='admin-dashboard'),
    path('admin/users/', AdminUsersAPIView.as_view(), name='admin-users'),
    path('admin/users/<int:pk>/', AdminUserDetailAPIView.as_view(), name='admin-user-detail'),
    path('admin/reports/', AdminReportsAPIView.as_view(), name='admin-reports'),
    path('admin/report-status/<int:pk>/', AdminReportStatusAPIView.as_view(), name='admin-report-status'),
    
    # Profile Management
    path('profile/', ProfileDetailAPIView.as_view(), name='profile-detail'),
    path('profile/update/', ProfileUpdateAPIView.as_view(), name='profile-update'),
    path('profile/deactivate/', ProfileDeactivateAPIView.as_view(), name='profile-deactivate'),
    path('profile/change-password/', ChangePasswordAPIView.as_view(), name='change-password'),
    
    # Router URLs (must come last to avoid conflicts)
    path('', include(router.urls)),
]
