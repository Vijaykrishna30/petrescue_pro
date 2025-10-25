#!/usr/bin/env python3
"""
Test admin dashboard access specifically
"""

import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"
FRONTEND_URL = "http://127.0.0.1:5173"

def test_admin_login_and_dashboard():
    """Test complete admin flow"""
    print("🔐 Testing Admin Login Flow...")
    
    # Step 1: Login as admin
    login_data = {
        "username": "admin",
        "password": "admin123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/token/", json=login_data)
        print(f"✅ Admin Login - Status: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ Login failed: {response.text}")
            return None
            
        data = response.json()
        access_token = data.get('access')
        print(f"   🎫 Token: {access_token[:20]}...")
        
        # Step 2: Get user details
        headers = {"Authorization": f"Bearer {access_token}"}
        user_response = requests.get(f"{BASE_URL}/user-details/", headers=headers)
        print(f"✅ User Details - Status: {user_response.status_code}")
        
        if user_response.status_code == 200:
            user_data = user_response.json()
            print(f"   👤 Username: {user_data.get('username')}")
            print(f"   👑 Role: {user_data.get('role')}")
            print(f"   🛡️  Is Admin: {user_data.get('role') == 'admin'}")
        
        # Step 3: Test admin dashboard endpoint
        dashboard_response = requests.get(f"{BASE_URL}/admin/dashboard/", headers=headers)
        print(f"✅ Admin Dashboard API - Status: {dashboard_response.status_code}")
        
        if dashboard_response.status_code == 200:
            dashboard_data = dashboard_response.json()
            print(f"   📊 Dashboard Data Available:")
            print(f"      - Total Pets: {dashboard_data.get('total_pets', 0)}")
            print(f"      - Total Users: {dashboard_data.get('total_users', 0)}")
            print(f"      - Total Stories: {dashboard_data.get('total_stories', 0)}")
            return access_token
        else:
            print(f"   ❌ Dashboard API Error: {dashboard_response.text}")
            return None
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return None

def test_frontend_access():
    """Test if frontend is running"""
    print("\n🌐 Testing Frontend Access...")
    
    try:
        # Test if frontend is running
        response = requests.get(FRONTEND_URL, timeout=5)
        print(f"✅ Frontend Running - Status: {response.status_code}")
        
        # Test admin dashboard route
        admin_url = f"{FRONTEND_URL}/admin/dashboard"
        admin_response = requests.get(admin_url, timeout=5)
        print(f"✅ Admin Dashboard Route - Status: {admin_response.status_code}")
        
        if admin_response.status_code == 200:
            print(f"   🎯 Admin dashboard page is accessible at: {admin_url}")
        
    except requests.exceptions.ConnectionError:
        print("❌ Frontend not running")
        print("   💡 Start with: cd frontend && npm run dev")
    except Exception as e:
        print(f"❌ Frontend error: {e}")

def main():
    print("🚀 Admin Dashboard Access Test")
    print("=" * 40)
    
    # Test backend admin functionality
    token = test_admin_login_and_dashboard()
    
    # Test frontend access
    test_frontend_access()
    
    print("\n" + "=" * 40)
    if token:
        print("✅ Backend admin functionality is working!")
        print("📝 To access admin dashboard:")
        print("1. Start frontend: cd frontend && npm run dev")
        print("2. Login with username: admin, password: admin123")
        print("3. Visit: http://localhost:5173/admin/dashboard")
    else:
        print("❌ Backend admin functionality has issues")

if __name__ == "__main__":
    main()