#!/usr/bin/env python3
"""
Check admin user details
"""

import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'pet_rescue_pro.settings')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()

def check_admin_user():
    """Check admin user details"""
    print("🔍 Checking admin user...")
    
    try:
        admin = User.objects.get(username='admin')
        print(f"✅ Admin user found:")
        print(f"   👤 Username: {admin.username}")
        print(f"   📧 Email: {admin.email}")
        print(f"   👑 Role: {admin.role}")
        print(f"   🛡️  Is Admin: {admin.role == 'admin'}")
        print(f"   🔑 Is Staff: {admin.is_staff}")
        print(f"   🔐 Is Superuser: {admin.is_superuser}")
        
        if admin.role != 'admin':
            print(f"\n⚠️  ISSUE: Admin user role is '{admin.role}', should be 'admin'")
            print("🔧 Fixing admin role...")
            admin.role = 'admin'
            admin.save()
            print("✅ Admin role fixed!")
        
        return True
        
    except User.DoesNotExist:
        print("❌ Admin user not found!")
        print("🔧 Creating admin user...")
        
        admin = User.objects.create_user(
            username='admin',
            email='admin@example.com',
            password='admin123',
            role='admin',
            is_staff=True,
            is_superuser=True
        )
        print("✅ Admin user created!")
        return True
        
    except Exception as e:
        print(f"❌ Error checking admin user: {e}")
        return False

def check_regular_user():
    """Check the regular user that's currently logged in"""
    print("\n🔍 Checking regular user (vij@gmail.com)...")
    
    try:
        user = User.objects.get(email='vij@gmail.com')
        print(f"✅ Regular user found:")
        print(f"   👤 Username: {user.username}")
        print(f"   📧 Email: {user.email}")
        print(f"   👑 Role: {user.role}")
        print(f"   🛡️  Is Admin: {user.role == 'admin'}")
        
        print(f"\n💡 This is why you don't see admin dashboard - you're logged in as a regular user!")
        
    except User.DoesNotExist:
        print("❌ Regular user not found")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    check_admin_user()
    check_regular_user()
    
    print("\n" + "="*50)
    print("🎯 TO ACCESS ADMIN DASHBOARD:")
    print("1. Logout from current user (vij@gmail.com)")
    print("2. Login as: admin / admin123")
    print("3. Look for 'Admin Dashboard' in profile dropdown")
    print("="*50)