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

from .models import Pet, PetMedicalHistory, PetReport, Notification
from .serializers import (
    UserRegistrationSerializer, UserSerializer,
    PetSerializer, PetMedicalHistorySerializer, PetReportSerializer, NotificationSerializer
)
from .serializers import FeedbackSerializer
from .permissions import IsAdminRole

User = get_user_model()

class UserRegistrationView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({"message": "User registered successfully", "user_id": user.id}, status=status.HTTP_201_CREATED)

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

            # Attach image if provided
            image = files.get('image') or None
            if image:
                pet.image.save(image.name, image, save=True)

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


class FeedbackCreateAPIView(APIView):
    """POST /api/feedback/ - allows logged-in users to submit feedback."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = FeedbackSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response({"message": "Feedback submitted successfully", "feedback_id": serializer.instance.id}, status=201)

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
