#!/usr/bin/env python3
"""
Debug 404 error for admin profile changes
"""

import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"
FRONTEND_URL = "http://localhost:5173"

def test_admin_login_and_routes():
    """Test admin login and check available routes"""
    print("🔍 Testing Admin Login and Routes...")
    
    # Step 1: Login as admin
    try:
        login_response = requests.post(f"{BASE_URL}/auth/token/", json={
            "username": "admin@example.com",
            "password": "admin123"
        })
        
        if login_response.status_code != 200:
            print(f"❌ Admin login failed: {login_response.status_code}")
            return None
        
        token_data = login_response.json()
        token = token_data['access']
        headers = {"Authorization": f"Bearer {token}"}
        
        print("✅ Admin login successful")
        
        # Step 2: Test user details endpoint
        user_response = requests.get(f"{BASE_URL}/user-details/", headers=headers)
        if user_response.status_code == 200:
            user_data = user_response.json()
            print(f"✅ User details: {user_data['username']} (role: {user_data['role']})")
        else:
            print(f"❌ User details failed: {user_response.status_code}")
        
        # Step 3: Test admin dashboard endpoint
        dashboard_response = requests.get(f"{BASE_URL}/admin/dashboard/", headers=headers)
        if dashboard_response.status_code == 200:
            print("✅ Admin dashboard API working")
        else:
            print(f"❌ Admin dashboard API failed: {dashboard_response.status_code}")
        
        # Step 4: Test profile update endpoint
        profile_response = requests.get(f"{BASE_URL}/profile/", headers=headers)
        if profile_response.status_code == 200:
            print("✅ Profile endpoint working")
        else:
            print(f"⚠️  Profile endpoint: {profile_response.status_code}")
            
        # Step 5: Test profile update endpoint (alternative)
        profile_update_response = requests.get(f"{BASE_URL}/profile/update/", headers=headers)
        if profile_update_response.status_code in [200, 405]:  # 405 = Method not allowed (GET on POST endpoint)
            print("✅ Profile update endpoint exists")
        else:
            print(f"❌ Profile update endpoint: {profile_update_response.status_code}")
        
        return headers
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return None

def test_frontend_routes():
    """Test frontend routes that might be causing 404"""
    print("\n🌐 Testing Frontend Routes...")
    
    routes_to_test = [
        "/admin/dashboard",
        "/profile",
        "/settings"
    ]
    
    for route in routes_to_test:
        try:
            response = requests.get(f"{FRONTEND_URL}{route}", timeout=5)
            if response.status_code == 200:
                print(f"✅ {route} - Status: 200")
            else:
                print(f"⚠️  {route} - Status: {response.status_code}")
        except Exception as e:
            print(f"❌ {route} - Error: {e}")

def check_backend_urls():
    """Check what URLs are available in the backend"""
    print("\n🔍 Checking Backend URL Configuration...")
    
    # Test common endpoints
    endpoints_to_test = [
        "/auth/token/",
        "/user-details/",
        "/admin/dashboard/",
        "/profile/",
        "/profile/update/",
        "/pets/",
        "/feedback/"
    ]
    
    for endpoint in endpoints_to_test:
        try:
            response = requests.get(f"{BASE_URL}{endpoint}", timeout=5)
            if response.status_code in [200, 401, 403, 405]:  # These are "good" responses (endpoint exists)
                print(f"✅ {endpoint} - Endpoint exists (Status: {response.status_code})")
            elif response.status_code == 404:
                print(f"❌ {endpoint} - NOT FOUND (404)")
            else:
                print(f"⚠️  {endpoint} - Status: {response.status_code}")
        except Exception as e:
            print(f"❌ {endpoint} - Error: {e}")

if __name__ == "__main__":
    print("🔍 Debugging 404 Error")
    print("=" * 50)
    
    # Test admin login and routes
    headers = test_admin_login_and_routes()
    
    # Test frontend routes
    test_frontend_routes()
    
    # Check backend URLs
    check_backend_urls()
    
    print("\n" + "=" * 50)
    print("💡 Common 404 Issues:")
    print("1. Missing API endpoint in backend")
    print("2. Incorrect URL in frontend")
    print("3. Missing route in urls.py")
    print("4. Authentication required but not provided")
    print("=" * 50)