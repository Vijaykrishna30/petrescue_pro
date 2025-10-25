#!/usr/bin/env python3
"""
Step 2: Test frontend functionality and admin login
"""

import requests
import json

def test_admin_login():
    """Test admin login through backend API"""
    print("🔍 Step 2: Testing admin login functionality...")
    
    backend_url = "http://127.0.0.1:8000/api"
    
    try:
        # Test admin login
        login_response = requests.post(f"{backend_url}/auth/token/", json={
            "username": "admin",
            "password": "admin123"
        })
        
        if login_response.status_code == 200:
            token_data = login_response.json()
            print("✅ Admin login successful!")
            print(f"   👤 Username: admin")
            print(f"   🔑 Token received: {token_data['access'][:20]}...")
            
            # Test user details
            headers = {"Authorization": f"Bearer {token_data['access']}"}
            user_response = requests.get(f"{backend_url}/user-details/", headers=headers)
            
            if user_response.status_code == 200:
                user_data = user_response.json()
                print(f"   👑 Role: {user_data['role']}")
                
                if user_data['role'] == 'admin':
                    print("✅ User has admin privileges!")
                    return True
                else:
                    print(f"❌ User role is '{user_data['role']}', not 'admin'")
                    return False
            else:
                print(f"❌ Failed to get user details: {user_response.status_code}")
                return False
        else:
            print(f"❌ Admin login failed: {login_response.status_code}")
            print(f"   Response: {login_response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing admin login: {e}")
        return False

def test_admin_dashboard_api():
    """Test admin dashboard API"""
    print("\n🔍 Testing admin dashboard API...")
    
    backend_url = "http://127.0.0.1:8000/api"
    
    try:
        # Login first
        login_response = requests.post(f"{backend_url}/auth/token/", json={
            "username": "admin",
            "password": "admin123"
        })
        
        if login_response.status_code == 200:
            token = login_response.json()['access']
            headers = {"Authorization": f"Bearer {token}"}
            
            # Test dashboard API
            dashboard_response = requests.get(f"{backend_url}/admin/dashboard/", headers=headers)
            
            if dashboard_response.status_code == 200:
                data = dashboard_response.json()
                print("✅ Admin dashboard API working!")
                print(f"   📊 Total Pets: {data.get('total_pets', 0)}")
                print(f"   👥 Total Users: {data.get('total_users', 0)}")
                print(f"   💖 Total Stories: {data.get('total_stories', 0)}")
                print(f"   ✅ Resolved Cases: {data.get('resolved_cases', 0)}")
                return True
            else:
                print(f"❌ Dashboard API failed: {dashboard_response.status_code}")
                return False
        else:
            print("❌ Could not login for dashboard test")
            return False
            
    except Exception as e:
        print(f"❌ Error testing dashboard API: {e}")
        return False

if __name__ == "__main__":
    login_ok = test_admin_login()
    dashboard_ok = test_admin_dashboard_api()
    
    if login_ok and dashboard_ok:
        print("\n🎉 Step 2 Complete: Admin functionality is working!")
    else:
        print("\n❌ Step 2 Failed: Issues with admin functionality")