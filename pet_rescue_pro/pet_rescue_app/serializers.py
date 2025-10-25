# pet_rescue_app/serializers.py
from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Pet, PetMedicalHistory, PetReport, Notification, Feedback, Favourite

User = get_user_model()

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    password_confirm = serializers.CharField(write_only=True, required=False)
    username = serializers.CharField(required=False, allow_blank=True)
    
    class Meta:
        model = User
        fields = ("id", "username", "email", "password", "password_confirm", "phone", "address", "role")

    def validate(self, attrs):
        # Remove password_confirm from validation data if present
        password_confirm = attrs.pop('password_confirm', None)
        
        # If no username provided, use email as username
        if not attrs.get('username'):
            attrs['username'] = attrs['email']
        
        # Check if username already exists
        if User.objects.filter(username=attrs['username']).exists():
            raise serializers.ValidationError({
                'username': 'A user with this username already exists.'
            })
        
        # Check if email already exists
        if User.objects.filter(email=attrs['email']).exists():
            raise serializers.ValidationError({
                'email': 'A user with this email already exists.'
            })
        
        return attrs

    def create(self, validated_data):
        password = validated_data.pop('password')
        # Remove password_confirm if it somehow made it through
        validated_data.pop('password_confirm', None)
        
        user = User(**validated_data)
        user.set_password(password)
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
    username = serializers.SerializerMethodField()

    class Meta:
        model = Feedback
        fields = ("id", "user", "username", "title", "description", "image", "is_anonymous", "created_on")
        read_only_fields = ("user", "created_on")

    def get_username(self, obj):
        if obj.is_anonymous:
            return "Anonymous"
        return obj.user.username if obj.user else "Unknown"


class FavouriteSerializer(serializers.ModelSerializer):
    pet = PetSerializer(read_only=True)
    user = UserSerializer(read_only=True)

    class Meta:
        model = Favourite
        fields = ("id", "user", "pet", "created_on")
        read_only_fields = ("user", "created_on")
