# pet_rescue_app/models.py
from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    ROLE_CHOICES = (
        ('user', 'User'),
        ('admin', 'Admin'),
    )
    # username is still available from AbstractUser
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='user')
    phone = models.CharField(max_length=20, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    created_on = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.username

class Pet(models.Model):
    owner = models.ForeignKey('User', on_delete=models.CASCADE, related_name='pets')
    name = models.CharField(max_length=100)
    pet_type = models.CharField(max_length=50)
    breed = models.CharField(max_length=100, blank=True)
    age = models.PositiveIntegerField(null=True, blank=True)
    color = models.CharField(max_length=50, blank=True)
    # human-readable address
    location = models.CharField(max_length=255, blank=True)
    # optional coordinates (latitude / longitude) for map integration
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    # optional uploaded image
    image = models.ImageField(upload_to='pets/', null=True, blank=True)
    pet_status = models.CharField(max_length=20, choices=[('lost','Lost'),('found','Found'),('adopt','Adopt')], default='lost')
    is_vaccinated = models.BooleanField(default=False)
    created_on = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.pet_type})"

class PetMedicalHistory(models.Model):
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='medical_histories')
    vaccinations = models.TextField(blank=True)
    health_notes = models.TextField(blank=True)

    def __str__(self):
        return f"MedicalHistory for {self.pet.name}"

class PetReport(models.Model):
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='reports')
    report_type = models.CharField(max_length=20, choices=[('lost','Lost'),('found','Found'),('adopt','Adopt')])
    report_date = models.DateTimeField(auto_now_add=True)
    report_location = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)

    def __str__(self):
        return f"Report({self.report_type}) for {self.pet.name}"

class Notification(models.Model):
    # Notification is created when user raises a pet request
    user = models.ForeignKey('User', on_delete=models.CASCADE, related_name='notifications')
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_on = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Notification for admin: {self.pet.name}"


class Feedback(models.Model):
    """Enhanced feedback model for user stories with images."""
    user = models.ForeignKey('User', on_delete=models.CASCADE, related_name='feedbacks')
    title = models.CharField(max_length=255)  # Changed from subject
    description = models.TextField()  # Changed from message
    image = models.ImageField(upload_to='feedback/', null=True, blank=True)
    is_anonymous = models.BooleanField(default=False)
    created_on = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_on']

    def __str__(self):
        return f"Story: {self.title} by {self.user.username if not self.is_anonymous else 'Anonymous'}"


class Favourite(models.Model):
    """Model for users to save their favourite pets."""
    user = models.ForeignKey('User', on_delete=models.CASCADE, related_name='favourites')
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='favourited_by')
    created_on = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'pet')  # Prevent duplicate favourites

    def __str__(self):
        return f"{self.user.username} favourited {self.pet.name}"
