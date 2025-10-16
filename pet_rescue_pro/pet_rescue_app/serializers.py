# pet_rescue_app/serializers.py
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Pet, PetMedicalHistory, PetReport, Notification, Feedback  # <-- added Feedback

User = get_user_model()

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    class Meta:
        model = User
        fields = ("id", "username", "email", "password", "phone", "address", "role")

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        # keep default 'role' unless overridden
        user.save()
        return user

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        exclude = ('password',)

class PetSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)
    image = serializers.ImageField(required=False, allow_null=True)
    latitude = serializers.FloatField(required=False, allow_null=True)
    longitude = serializers.FloatField(required=False, allow_null=True)
    class Meta:
        model = Pet
        fields = "__all__"
        read_only_fields = ("owner", "created_on")

class PetMedicalHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = PetMedicalHistory
        fields = "__all__"
        read_only_fields = ("pet",)

class PetReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = PetReport
        fields = "__all__"
        read_only_fields = ("pet", "report_date")

class NotificationSerializer(serializers.ModelSerializer):
    pet = PetSerializer(read_only=True)
    user = UserSerializer(read_only=True)
    class Meta:
        model = Notification
        fields = "__all__"

# -----------------------------
# Corrected FeedbackSerializer
# -----------------------------
class FeedbackSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Feedback  # <-- use direct import, not getattr(__import__)
        fields = ("id", "user", "subject", "message", "created_on")
        read_only_fields = ("user", "created_on")
