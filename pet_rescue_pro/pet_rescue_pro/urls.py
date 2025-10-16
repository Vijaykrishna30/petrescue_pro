# pet_rescue_pro/urls.py
from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from django.conf import settings
from django.conf.urls.static import static

def home(request):
    return JsonResponse({"message": "Pet Rescue Backend is running!"})

urlpatterns = [
    path('', home),  # <-- this line shows message at root URL
    path('admin/', admin.site.urls),
    path('api/', include('pet_rescue_app.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
