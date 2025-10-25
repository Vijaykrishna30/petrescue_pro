#!/usr/bin/env python3
"""
Create admin user for testing
"""

import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'pet_rescue_pro.settings')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()

def create_admin():
    username = 'admin'
    email = 'admin@example.com'
    password = 'admin123'
    
    try:
        # Check if admin user already exists
        if User.objects.filter(username=username).exists():
            admin_user = User.objects.get(username=username)
            admin_user.role = 'admin'
            admin_user.is_staff = True
            admin_user.is_superuser = True
            admin_user.set_password(password)
            admin_user.save()
            print(f"✅ Admin user updated: {username}")
        else:
            # Create new admin user
            admin_user = User.objects.create_user(
                username=username,
                email=email,
                password=password,
                role='admin',
                is_staff=True,
                is_superuser=True
            )
            print(f"✅ Admin user created: {username}")
        
        print(f"   📧 Email: {email}")
        print(f"   🔑 Password: {password}")
        print(f"   👑 Role: {admin_user.role}")
        
    except Exception as e:
        print(f"❌ Error creating admin user: {e}")

if __name__ == "__main__":
    create_admin()