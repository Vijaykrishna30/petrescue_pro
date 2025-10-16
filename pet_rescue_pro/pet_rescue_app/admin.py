# pet_rescue_app/admin.py
from django.contrib import admin
from django.contrib.auth import get_user_model
from .models import Pet, PetMedicalHistory, PetReport, Notification

User = get_user_model()

admin.site.register(User)
admin.site.register(Pet)
admin.site.register(PetMedicalHistory)
admin.site.register(PetReport)
admin.site.register(Notification)
