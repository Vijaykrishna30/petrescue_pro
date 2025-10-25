#!/usr/bin/env python3
"""
Debug frontend issue - check what's actually happening
"""

import requests
import json

FRONTEND_URL = "http://localhost:5173"
BACKEND_URL = "http://127.0.0.1:8000/api"

def test_frontend_routes():
    """Test frontend routes"""
    print("🌐 Testing Frontend Routes...")
    
    routes_to_test = [
        "/",
        "/login", 
        "/register",
        "/feedback",
        "/admin/dashboard"
    ]
    
    for route in routes_to_test:
        try:
            response = requests.get(f"{FRONTEND_URL}{route}", timeout=10)
            print(f"✅ {route} - Status: {response.status_code}")
            
            # Check if it's returning HTML (React app) or error
            content_type = response.headers.get('content-type', '')
            if 'text/html' in content_type:
                print(f"   📄 Returns HTML (React app)")
            else:
                print(f"   ⚠️  Content-Type: {content_type}")
                
        except requests.exceptions.ConnectionError:
            print(f"❌ {route} - Frontend not accessible")
        except Exception as e:
            print(f"❌ {route} - Error: {e}")

def test_admin_login_flow():
    """Test the complete admin login flow"""
    print("\n🔐 Testing Admin Login Flow...")
    
    # Step 1: Get admin token from backend
    try:
        login_response = requests.post(f"{BACKEND_URL}/auth/token/", json={
            "username": "admin",
            "password": "admin123"
        })
        
        if login_response.status_code == 200:
            token_data = login_response.json()
            print("✅ Backend admin login successful")
            
            # Step 2: Get user details
            headers = {"Authorization": f"Bearer {token_data['access']}"}
            user_response = requests.get(f"{BACKEND_URL}/user-details/", headers=headers)
            
            if user_response.status_code == 200:
                user_data = user_response.json()
                print(f"✅ User details: {user_data['username']} (role: {user_data['role']})")
                
                if user_data['role'] == 'admin':
                    print("✅ User has admin role")
                else:
                    print(f"❌ User role is '{user_data['role']}', not 'admin'")
                    
            else:
                print(f"❌ Failed to get user details: {user_response.text}")
        else:
            print(f"❌ Backend admin login failed: {login_response.text}")
            
    except Exception as e:
        print(f"❌ Admin login error: {e}")

def check_console_errors():
    """Provide instructions to check console errors"""
    print("\n🔍 Frontend Debugging Steps:")
    print("1. Open browser developer tools (F12)")
    print("2. Go to Console tab")
    print("3. Look for any red error messages")
    print("4. Go to Network tab")
    print("5. Try to login and see if API calls are successful")
    print()
    print("Common issues to look for:")
    print("- CORS errors")
    print("- 404 errors for missing components")
    print("- Authentication failures")
    print("- JavaScript compilation errors")

def main():
    print("🔍 Frontend Issue Debugging")
    print("=" * 50)
    
    test_frontend_routes()
    test_admin_login_flow()
    check_console_errors()
    
    print("\n" + "=" * 50)
    print("📋 Next Steps:")
    print("1. Check browser console for errors")
    print("2. Try logging in with admin/admin123")
    print("3. Look for 'Admin Dashboard' in profile dropdown")
    print("4. Try direct URL: http://localhost:5173/admin/dashboard")

if __name__ == "__main__":
    main()