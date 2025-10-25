# pet_rescue_app/management/commands/reset_password.py
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

User = get_user_model()

class Command(BaseCommand):
    help = 'Reset user password for testing'

    def add_arguments(self, parser):
        parser.add_argument('email', type=str, help='Email of user to reset password')
        parser.add_argument('--password', type=str, default='password123', help='New password (default: password123)')

    def handle(self, *args, **options):
        email = options['email']
        new_password = options['password']
        
        try:
            user = User.objects.get(email=email)
            user.set_password(new_password)
            user.save()
            self.stdout.write(self.style.SUCCESS(f"Password reset for user: {user.username} ({user.email})"))
            self.stdout.write(f"New password: {new_password}")
        except User.DoesNotExist:
            self.stdout.write(self.style.ERROR(f"User with email {email} does not exist"))