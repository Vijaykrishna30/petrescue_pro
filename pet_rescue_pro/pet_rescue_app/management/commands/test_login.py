# pet_rescue_app/management/commands/test_login.py
from django.core.management.base import BaseCommand
from django.contrib.auth import authenticate
from django.contrib.auth import get_user_model

User = get_user_model()

class Command(BaseCommand):
    help = 'Test login functionality with email'

    def add_arguments(self, parser):
        parser.add_argument('email', type=str, help='Email to test login with')
        parser.add_argument('password', type=str, help='Password to test login with')

    def handle(self, *args, **options):
        email = options['email']
        password = options['password']
        
        self.stdout.write(f"Testing login with email: {email}")
        
        # Test authentication
        user = authenticate(username=email, password=password)
        
        if user:
            self.stdout.write(self.style.SUCCESS(f"Login successful! User: {user.username} ({user.email})"))
        else:
            self.stdout.write(self.style.ERROR("Login failed!"))
            
            # Check if user exists
            try:
                existing_user = User.objects.get(email=email)
                self.stdout.write(f"User exists: {existing_user.username} ({existing_user.email})")
                self.stdout.write("Password might be incorrect")
            except User.DoesNotExist:
                self.stdout.write("User with this email does not exist")