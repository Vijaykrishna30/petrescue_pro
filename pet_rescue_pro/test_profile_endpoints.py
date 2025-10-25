#!/usr/bin/env python3
"""
Test profile endpoints after adding them
"""

import requests
import time

BASE_URL = "http://127.0.0.1:8000/api"

def test_profile_endpoints():
    """Test profile endpoints with authentication"""
    print("🔍 Testing Profile Endpoints...")
    
    # Step 1: Login as admin
    try:
        login_response = requests.post(f"{BASE_URL}/auth/token/", json={
            "username": "admin@example.com",
            "password": "admin123"
        })
        
        if login_response.status_code != 200:
            print(f"❌ Admin login failed: {login_response.status_code}")
            return
        
        token = login_response.json()['access']
        headers = {"Authorization": f"Bearer {token}"}
        print("✅ Admin login successful")
        
        # Step 2: Test profile detail endpoint
        print("\n📋 Testing GET /api/profile/")
        profile_response = requests.get(f"{BASE_URL}/profile/", headers=headers)
        print(f"Status: {profile_response.status_code}")
        
        if profile_response.status_code == 200:
            print("✅ Profile detail endpoint working")
            profile_data = profile_response.json()
            print(f"   User: {profile_data.get('username', 'N/A')}")
            print(f"   Email: {profile_data.get('email', 'N/A')}")
            print(f"   Role: {profile_data.get('role', 'N/A')}")
        elif profile_response.status_code == 404:
            print("❌ Profile detail endpoint NOT FOUND (404)")
            print("   This means the URL is not configured correctly")
        else:
            print(f"⚠️  Profile detail endpoint returned: {profile_response.status_code}")
            print(f"   Response: {profile_response.text}")
        
        # Step 3: Test profile update endpoint
        print("\n📝 Testing PUT /api/profile/update/")
        update_data = {
            "first_name": "Admin",
            "last_name": "User"
        }
        update_response = requests.put(f"{BASE_URL}/profile/update/", 
                                     json=update_data, headers=headers)
        print(f"Status: {update_response.status_code}")
        
        if update_response.status_code == 200:
            print("✅ Profile update endpoint working")
            update_result = update_response.json()
            print(f"   Message: {update_result.get('message', 'N/A')}")
        elif update_response.status_code == 404:
            print("❌ Profile update endpoint NOT FOUND (404)")
            print("   This means the URL is not configured correctly")
        else:
            print(f"⚠️  Profile update endpoint returned: {update_response.status_code}")
            print(f"   Response: {update_response.text}")
        
    except Exception as e:
        print(f"❌ Error: {e}")

def check_django_urls():
    """Check if Django is recognizing the new URLs"""
    print("\n🔍 Checking Django URL Recognition...")
    
    # Test a few endpoints to see if Django is responding
    endpoints = [
        "/auth/token/",
        "/user-details/", 
        "/admin/dashboard/",
        "/profile/",
        "/profile/update/"
    ]
    
    for endpoint in endpoints:
        try:
            response = requests.get(f"{BASE_URL}{endpoint}", timeout=3)
            if response.status_code == 404:
                print(f"❌ {endpoint} - NOT FOUND (URL not configured)")
            elif response.status_code in [200, 401, 403, 405]:
                print(f"✅ {endpoint} - URL recognized (Status: {response.status_code})")
            else:
                print(f"⚠️  {endpoint} - Status: {response.status_code}")
        except Exception as e:
            print(f"❌ {endpoint} - Error: {e}")

if __name__ == "__main__":
    print("🔍 Profile Endpoints Test")
    print("=" * 50)
    
    check_django_urls()
    test_profile_endpoints()
    
    print("\n" + "=" * 50)
    print("💡 If endpoints are still 404:")
    print("1. Restart Django server: python manage.py runserver")
    print("2. Check for syntax errors in urls.py")
    print("3. Check for import errors in views.py")
    print("=" * 50)