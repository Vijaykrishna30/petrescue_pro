# pet_rescue_app/management/commands/check_users.py
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

User = get_user_model()

class Command(BaseCommand):
    help = 'Check for duplicate users and display user information'

    def handle(self, *args, **options):
        self.stdout.write("Checking users in database...")
        
        users = User.objects.all()
        self.stdout.write(f"Total users: {users.count()}")
        
        for user in users:
            self.stdout.write(f"ID: {user.id}, Username: {user.username}, Email: {user.email}")
        
        # Check for duplicate emails
        from django.db.models import Count
        duplicate_emails = User.objects.values('email').annotate(count=Count('email')).filter(count__gt=1)
        if duplicate_emails:
            self.stdout.write(self.style.WARNING("Duplicate emails found:"))
            for dup in duplicate_emails:
                self.stdout.write(f"Email: {dup['email']} appears {dup['count']} times")
        
        # Check for duplicate usernames
        duplicate_usernames = User.objects.values('username').annotate(count=Count('username')).filter(count__gt=1)
        if duplicate_usernames:
            self.stdout.write(self.style.WARNING("Duplicate usernames found:"))
            for dup in duplicate_usernames:
                self.stdout.write(f"Username: {dup['username']} appears {dup['count']} times")
        
        if not duplicate_emails and not duplicate_usernames:
            self.stdout.write(self.style.SUCCESS("No duplicates found!"))