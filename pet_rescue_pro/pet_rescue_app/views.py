# pet_rescue_app/views.py
from rest_framework import viewsets, status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth import get_user_model
from rest_framework.decorators import action
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from django.shortcuts import get_object_or_404
from django.db import transaction
from django.utils import timezone

from .models import Pet, PetMedicalHistory, PetReport, Notification, Favourite, Feedback
from .serializers import (
    UserRegistrationSerializer, UserSerializer,
    PetSerializer, PetMedicalHistorySerializer, PetReportSerializer, NotificationSerializer,
    FeedbackSerializer, FavouriteSerializer
)
from .permissions import IsAdminRole

User = get_user_model()

class UserRegistrationView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            try:
                user = serializer.save()
                return Response({
                    "message": "User registered successfully", 
                    "user_id": user.id
                }, status=status.HTTP_201_CREATED)
            except Exception as e:
                return Response({
                    "error": "Registration failed", 
                    "detail": str(e)
                }, status=status.HTTP_400_BAD_REQUEST)
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UserDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

class PetViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = PetSerializer
    queryset = Pet.objects.all()
    parser_classes = (MultiPartParser, FormParser)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def perform_update(self, serializer):
        # owner should not change
        serializer.save()

    # optional: endpoint: /api/pets/my/
    @action(detail=False, methods=["get"])
    def my(self, request):
        qs = self.get_queryset().filter(owner=request.user)
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

class PetRequestAPIView(APIView):
    """
    Endpoint: POST /api/pet/pet-request-form/
    Creates Pet + PetMedicalHistory + PetReport + Notification in one transaction.
    Accepts multipart/form-data so callers can attach an image and coordinates.
    """
    permission_classes = [IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request):
        data = request.data
        files = request.FILES

        # required pet fields (some optional)
        name = data.get("name")
        pet_type = data.get("pet_type")
        if not name or not pet_type:
            return Response({"error": "name and pet_type are required"}, status=400)

        with transaction.atomic():
            pet = Pet.objects.create(
                owner=request.user,
                name=name,
                pet_type=pet_type,
                breed=data.get("breed", ""),
                age=(data.get("age") or None),
                color=data.get("color", ""),
                location=data.get("location", ""),
                pet_status=data.get("pet_status", "found"),
                is_vaccinated=(data.get("is_vaccinated") in [True, 'true', 'True', '1', 1, 'on'])
            )

            # Attach image if provided (handle both single image and multiple images)
            image = files.get('image') or files.get('image_0') or None
            if image:
                pet.image.save(image.name, image, save=True)
            
            # Handle multiple images (for now, just use the first one)
            # TODO: Implement proper multiple image support in the Pet model
            for key in files.keys():
                if key.startswith('image_') and not pet.image:
                    image = files[key]
                    pet.image.save(image.name, image, save=True)
                    break

            # Attach coordinates if provided
            lat = data.get('latitude') or data.get('lat')
            lng = data.get('longitude') or data.get('lng') or data.get('lon')
            try:
                if lat:
                    pet.latitude = float(lat)
                if lng:
                    pet.longitude = float(lng)
                if lat or lng:
                    pet.save()
            except (TypeError, ValueError):
                # ignore invalid coords; they can be validated client-side
                pass

            PetMedicalHistory.objects.create(
                pet=pet,
                vaccinations=data.get("vaccinations", ""),
                health_notes=data.get("health_notes", "")
            )

            PetReport.objects.create(
                pet=pet,
                report_type=data.get("pet_status", "found"),
                report_location=data.get("report_location", ""),
                description=data.get("description", "")
            )

            # Create notification for admin(s)
            message = data.get("notification_message", f"New pet request by {request.user.username} for pet {pet.name}")
            notification = Notification.objects.create(
                user=request.user,
                pet=pet,
                message=message
            )

        return Response({
            "message": "Pet request submitted successfully",
            "pet_id": pet.id,
            "notification_id": notification.id
        }, status=201)

class NotificationsListAPIView(APIView):
    """
    GET /api/admin/notifications/   (admin only)
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        notifications = Notification.objects.all().order_by("-created_on")
        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data)


class UserNotificationsAPIView(APIView):
    """
    GET /api/notifications/ - Get user's notifications
    DELETE /api/notifications/ - Clear all user's notifications
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        notifications = Notification.objects.filter(user=request.user).order_by("-created_on")
        serializer = NotificationSerializer(notifications, many=True)
        return Response(serializer.data)
    
    def delete(self, request):
        Notification.objects.filter(user=request.user).delete()
        return Response({"message": "All notifications cleared"}, status=200)


class NotificationDetailAPIView(APIView):
    """
    PATCH /api/notifications/{id}/ - Mark notification as read
    """
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        try:
            notification = Notification.objects.get(pk=pk, user=request.user)
            notification.is_read = True
            notification.save()
            return Response({"message": "Notification marked as read"}, status=200)
        except Notification.DoesNotExist:
            return Response({"error": "Notification not found"}, status=404)


class FeedbackAPIView(APIView):
    """
    GET /api/feedback/ - Get all feedback/stories (public)
    POST /api/feedback/ - Create new feedback/story (authenticated)
    """
    parser_classes = (MultiPartParser, FormParser)

    def get_permissions(self):
        """
        Allow GET requests without authentication, require authentication for POST
        """
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAuthenticated()]

    def get(self, request):
        feedbacks = Feedback.objects.all().order_by('-created_on')
        serializer = FeedbackSerializer(feedbacks, many=True)
        return Response(serializer.data)

    def post(self, request):
        # Handle both JSON and multipart data
        data = request.data.copy()
        
        # Convert string boolean to actual boolean for is_anonymous
        if 'is_anonymous' in data:
            data['is_anonymous'] = data['is_anonymous'] in ['true', 'True', True, '1', 1]
        
        serializer = FeedbackSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response({
            "message": "Story posted successfully!",
            "story": FeedbackSerializer(serializer.instance).data
        }, status=201)

class PetCompositeDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        pet = get_object_or_404(Pet, pk=pk)
        pet_data = PetSerializer(pet).data
        medical = PetMedicalHistorySerializer(pet.medical_histories.all(), many=True).data
        reports = PetReportSerializer(pet.reports.all(), many=True).data
        return Response({
            "pet": pet_data,
            "medical_history": medical,
            "reports": reports
        })


class FavouritesAPIView(APIView):
    """
    GET /api/pets/favourites/ - Get user's favourite pets
    POST /api/pets/favourites/ - Add a pet to favourites
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        favourites = Favourite.objects.filter(user=request.user).order_by('-created_on')
        serializer = FavouriteSerializer(favourites, many=True)
        return Response(serializer.data)

    def post(self, request):
        pet_id = request.data.get('pet_id')
        if not pet_id:
            return Response({"error": "pet_id is required"}, status=400)

        try:
            pet = Pet.objects.get(id=pet_id)
        except Pet.DoesNotExist:
            return Response({"error": "Pet not found"}, status=404)

        # Check if already favourited
        if Favourite.objects.filter(user=request.user, pet=pet).exists():
            return Response({"error": "Pet already in favourites"}, status=400)

        favourite = Favourite.objects.create(user=request.user, pet=pet)
        serializer = FavouriteSerializer(favourite)
        return Response(serializer.data, status=201)


class FavouriteDetailAPIView(APIView):
    """
    DELETE /api/pets/favourites/{id}/ - Remove a pet from favourites
    """
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        try:
            favourite = Favourite.objects.get(pk=pk, user=request.user)
            favourite.delete()
            return Response({"message": "Removed from favourites"}, status=200)
        except Favourite.DoesNotExist:
            return Response({"error": "Favourite not found"}, status=404)


class AdminDashboardAPIView(APIView):
    """
    GET /api/admin/dashboard/ - Get admin dashboard statistics
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        from django.db.models import Count
        from datetime import datetime, timedelta
        import calendar

        # Basic stats
        total_pets = Pet.objects.count()
        total_users = User.objects.count()
        total_feedbacks = Feedback.objects.count()
        
        # Pet status counts
        lost_count = Pet.objects.filter(pet_status='lost').count()
        found_count = Pet.objects.filter(pet_status='found').count()
        adopt_count = Pet.objects.filter(pet_status='adopt').count()
        
        # Monthly data for charts (last 6 months)
        monthly_data = []
        for i in range(6):
            date = datetime.now() - timedelta(days=30*i)
            month_name = calendar.month_abbr[date.month]
            
            month_pets = Pet.objects.filter(
                created_on__year=date.year,
                created_on__month=date.month
            )
            
            monthly_data.append({
                "month": month_name,
                "lost": month_pets.filter(pet_status='lost').count(),
                "found": month_pets.filter(pet_status='found').count(),
                "adopted": month_pets.filter(pet_status='adopt').count(),
                "total": month_pets.count()
            })
        
        monthly_data.reverse()  # Show oldest to newest
        
        return Response({
            "total_pets": total_pets,
            "total_users": total_users,
            "total_stories": total_feedbacks,
            "lost_count": lost_count,
            "found_count": found_count,
            "adopt_count": adopt_count,
            "resolved_cases": found_count + adopt_count,
            "monthly_data": monthly_data,
            "status_distribution": {
                "lost": lost_count,
                "found": found_count,
                "adopt": adopt_count
            }
        })


class AdminReportStatusAPIView(APIView):
    """
    PUT /api/admin/report-status/{id}/ - Update pet report status
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def put(self, request, pk):
        try:
            pet = Pet.objects.get(pk=pk)
            new_status = request.data.get('status')
            
            if new_status not in ['lost', 'found', 'adopt']:
                return Response({"error": "Invalid status"}, status=400)
            
            pet.pet_status = new_status
            pet.save()
            
            return Response({
                "message": f"Pet status updated to {new_status}",
                "pet": PetSerializer(pet).data
            })
        except Pet.DoesNotExist:
            return Response({"error": "Pet not found"}, status=404)


class ProfileDetailAPIView(APIView):
    """
    GET /api/profile/ - Get user profile details
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class ProfileUpdateAPIView(APIView):
    """
    PUT /api/profile/update/ - Update user profile
    POST /api/profile/update/ - Update user profile (alternative method)
    """
    permission_classes = [IsAuthenticated]

    def put(self, request):
        try:
            user = request.user
            data = request.data
            
            # Update allowed fields
            if 'username' in data:
                user.username = data['username']
            if 'email' in data:
                user.email = data['email']
            if 'first_name' in data:
                user.first_name = data['first_name']
            if 'last_name' in data:
                user.last_name = data['last_name']
            if 'phone_number' in data:
                user.phone_number = data['phone_number']
            if 'address' in data:
                user.address = data['address']
            
            user.save()
            
            return Response({
                "message": "Profile updated successfully",
                "user": UserSerializer(user).data
            })
            
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def post(self, request):
        # Allow POST method as well for compatibility
        return self.put(request)


class ProfileDeactivateAPIView(APIView):
    """
    PATCH /api/profile/deactivate/ - Deactivate user account
    """
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        try:
            user = request.user
            user.is_active = False
            user.save()
            
            return Response({
                "message": "Account deactivated successfully"
            })
            
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class ChangePasswordAPIView(APIView):
    """
    POST /api/profile/change-password/ - Change user password
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            user = request.user
            data = request.data
            
            current_password = data.get('current_password')
            new_password = data.get('new_password')
            
            if not current_password or not new_password:
                return Response(
                    {"error": "Both current_password and new_password are required"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Check current password
            if not user.check_password(current_password):
                return Response(
                    {"error": "Current password is incorrect"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Set new password
            user.set_password(new_password)
            user.save()
            
            return Response({
                "message": "Password changed successfully"
            })
            
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class AdminUsersAPIView(APIView):
    """
    GET /api/admin/users/ - Get all users for admin management
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        try:
            users = User.objects.all().order_by('-date_joined')
            serializer = UserSerializer(users, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class AdminUserDetailAPIView(APIView):
    """
    PATCH /api/admin/users/{id}/ - Update user status
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def patch(self, request, pk):
        try:
            user = get_object_or_404(User, pk=pk)
            
            # Don't allow deactivating the current admin user
            if user == request.user and 'is_active' in request.data and not request.data['is_active']:
                return Response(
                    {"error": "Cannot deactivate your own account"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Update allowed fields
            if 'is_active' in request.data:
                user.is_active = request.data['is_active']
            
            user.save()
            
            return Response({
                "message": "User updated successfully",
                "user": UserSerializer(user).data
            })
            
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class AdminReportsAPIView(APIView):
    """
    GET /api/admin/reports/ - Get system reports
    """
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get(self, request):
        try:
            # Generate basic reports data
            reports = [
                {
                    "id": 1,
                    "title": "Monthly Pet Statistics",
                    "type": "Statistics",
                    "created_on": timezone.now().isoformat(),
                    "status": "completed",
                    "data": {
                        "total_pets": Pet.objects.count(),
                        "lost_pets": Pet.objects.filter(pet_status='lost').count(),
                        "found_pets": Pet.objects.filter(pet_status='found').count(),
                        "adoption_pets": Pet.objects.filter(pet_status='adopt').count(),
                    }
                },
                {
                    "id": 2,
                    "title": "User Activity Summary",
                    "type": "Activity",
                    "created_on": (timezone.now() - timezone.timedelta(days=1)).isoformat(),
                    "status": "completed",
                    "data": {
                        "total_users": User.objects.count(),
                        "active_users": User.objects.filter(is_active=True).count(),
                        "admin_users": User.objects.filter(role='admin').count(),
                    }
                },
                {
                    "id": 3,
                    "title": "Success Rate Analysis",
                    "type": "Analysis",
                    "created_on": (timezone.now() - timezone.timedelta(days=2)).isoformat(),
                    "status": "completed",
                    "data": {
                        "total_cases": Pet.objects.count(),
                        "resolved_cases": Pet.objects.filter(pet_status='found').count(),
                        "success_rate": Pet.objects.filter(pet_status='found').count() / max(Pet.objects.count(), 1) * 100
                    }
                }
            ]
            
            return Response(reports)
            
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )