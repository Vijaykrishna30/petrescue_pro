
from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from .models import Pet, PetMedicalHistory, PetReport, Notification
from io import BytesIO
from PIL import Image

User = get_user_model()

class PetRequestFormIntegrationTest(TestCase):
	def setUp(self):
		self.client = APIClient()
		self.user = User.objects.create_user(username='testuser', email='test@example.com', password='testpass123')

	def get_token(self):
		# Try both /api/auth/token/ and /api/auth/login/ for compatibility
		resp = self.client.post('/api/auth/token/', {'username': 'testuser', 'password': 'testpass123'}, format='json')
		if resp.status_code == 200 and 'access' in resp.data:
			return resp.data['access']
		# fallback
		resp = self.client.post('/api/auth/login/', {'username': 'testuser', 'password': 'testpass123'}, format='json')
		if resp.status_code == 200:
			return resp.data.get('access') or resp.data.get('token') or resp.data.get('key')
		return None

	def make_image(self):
		# Create a simple in-memory image
		img = Image.new('RGB', (100, 100), color = (73, 109, 137))
		buf = BytesIO()
		img.save(buf, format='JPEG')
		buf.seek(0)
		return buf

	def test_pet_request_form_with_image_and_coords(self):
		token = self.get_token()
		self.assertIsNotNone(token, 'Could not obtain auth token')
		self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + token)

		img_file = self.make_image()
		img_file.name = 'testpet.jpg'

		payload = {
			'name': 'TestPet',
			'pet_type': 'dog',
			'breed': 'Mixed',
			'age': '2',
			'color': 'brown',
			'location': 'Test City',
			'is_vaccinated': 'true',
			'latitude': '12.9716',
			'longitude': '77.5946',
		}

		resp = self.client.post('/api/pet/pet-request-form/', data={**payload, 'image': img_file}, format='multipart')
		self.assertEqual(resp.status_code, 201, f'Expected 201, got {resp.status_code}: {resp.data}')
		pet_id = resp.data.get('pet_id')
		self.assertIsNotNone(pet_id)

		pet = Pet.objects.get(id=pet_id)
		self.assertEqual(pet.name, payload['name'])

		# latitude/longitude are DecimalFields — compare as floats with a tolerance
		self.assertAlmostEqual(float(pet.latitude), float(payload['latitude']), places=6)
		self.assertAlmostEqual(float(pet.longitude), float(payload['longitude']), places=6)

		# image should be present
		self.assertTrue(bool(pet.image))

		# Check related objects
		self.assertTrue(PetMedicalHistory.objects.filter(pet=pet).exists())
		self.assertTrue(PetReport.objects.filter(pet=pet).exists())
		self.assertTrue(Notification.objects.filter(pet=pet).exists())
