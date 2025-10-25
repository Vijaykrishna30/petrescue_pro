#!/usr/bin/env python3
"""
Test script to verify Feedback and Admin Dashboard functionality
"""

import requests
import json
import sys

# Configuration
BASE_URL = "http://127.0.0.1:8000/api"
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "admin123"

def test_feedback_endpoints():
    """Test feedback/stories endpoints"""
    print("🧪 Testing Feedback/Stories Endpoints...")
    
    try:
        # Test GET /api/feedback/ (should work without auth)
        response = requests.get(f"{BASE_URL}/feedback/")
        print(f"✅ GET /api/feedback/ - Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"   📊 Found {len(data)} stories")
        else:
            print(f"   ❌ Error: {response.text}")
            
    except Exception as e:
        print(f"   ❌ Connection error: {e}")

def test_admin_login():
    """Test admin login and get token"""
    print("\n🔐 Testing Admin Login...")
    
    try:
        login_data = {
            "username": ADMIN_USERNAME,
            "password": ADMIN_PASSWORD
        }
        
        response = requests.post(f"{BASE_URL}/auth/token/", json=login_data)
        print(f"✅ POST /api/auth/token/ - Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            access_token = data.get('access')
            print(f"   🎫 Token obtained successfully")
            return access_token
        else:
            print(f"   ❌ Login failed: {response.text}")
            return None
            
    except Exception as e:
        print(f"   ❌ Connection error: {e}")
        return None

def test_admin_dashboard(token):
    """Test admin dashboard endpoint"""
    print("\n📊 Testing Admin Dashboard...")
    
    if not token:
        print("   ⚠️  Skipping - no admin token available")
        return
    
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(f"{BASE_URL}/admin/dashboard/", headers=headers)
        print(f"✅ GET /api/admin/dashboard/ - Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"   📈 Dashboard data:")
            print(f"      - Total Pets: {data.get('total_pets', 0)}")
            print(f"      - Total Users: {data.get('total_users', 0)}")
            print(f"      - Total Stories: {data.get('total_stories', 0)}")
            print(f"      - Resolved Cases: {data.get('resolved_cases', 0)}")
        else:
            print(f"   ❌ Error: {response.text}")
            
    except Exception as e:
        print(f"   ❌ Connection error: {e}")

def test_frontend_routes():
    """Test if frontend routes are accessible"""
    print("\n🌐 Testing Frontend Routes...")
    
    frontend_url = "http://127.0.0.1:5173"
    routes = [
        "/feedback",
        "/admin/dashboard"
    ]
    
    for route in routes:
        try:
            response = requests.get(f"{frontend_url}{route}", timeout=5)
            print(f"✅ {route} - Status: {response.status_code}")
        except requests.exceptions.ConnectionError:
            print(f"⚠️  {route} - Frontend not running (start with 'npm run dev')")
        except Exception as e:
            print(f"❌ {route} - Error: {e}")

def main():
    print("🚀 Pet Rescue Pro - Feedback & Admin Dashboard Test")
    print("=" * 50)
    
    # Test backend endpoints
    test_feedback_endpoints()
    
    # Test admin functionality
    admin_token = test_admin_login()
    test_admin_dashboard(admin_token)
    
    # Test frontend routes
    test_frontend_routes()
    
    print("\n" + "=" * 50)
    print("✨ Test completed!")
    print("\n📝 Next steps:")
    print("1. Start backend: python manage.py runserver")
    print("2. Start frontend: npm run dev (in frontend directory)")
    print("3. Visit http://localhost:5173/feedback for stories")
    print("4. Visit http://localhost:5173/admin/dashboard for admin panel")

if __name__ == "__main__":
    main()