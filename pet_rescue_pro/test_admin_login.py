#!/usr/bin/env python3
"""
Test admin login with both username and email
"""

import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_login_methods():
    """Test both username and email login methods"""
    print("🔍 Testing Admin Login Methods...")
    
    # Method 1: Login with username
    print("\n1️⃣ Testing login with USERNAME:")
    try:
        response1 = requests.post(f"{BASE_URL}/auth/token/", json={
            "username": "admin",
            "password": "admin123"
        })
        
        if response1.status_code == 200:
            print("✅ Username login: SUCCESS")
            token_data = response1.json()
            
            # Get user details
            headers = {"Authorization": f"Bearer {token_data['access']}"}
            user_response = requests.get(f"{BASE_URL}/user-details/", headers=headers)
            if user_response.status_code == 200:
                user_data = user_response.json()
                print(f"   👤 User: {user_data['username']}")
                print(f"   📧 Email: {user_data['email']}")
                print(f"   👑 Role: {user_data['role']}")
        else:
            print(f"❌ Username login failed: {response1.status_code}")
            print(f"   Response: {response1.text}")
            
    except Exception as e:
        print(f"❌ Username login error: {e}")
    
    # Method 2: Login with email
    print("\n2️⃣ Testing login with EMAIL:")
    try:
        response2 = requests.post(f"{BASE_URL}/auth/token/", json={
            "username": "admin@example.com",
            "password": "admin123"
        })
        
        if response2.status_code == 200:
            print("✅ Email login: SUCCESS")
            token_data = response2.json()
            
            # Get user details
            headers = {"Authorization": f"Bearer {token_data['access']}"}
            user_response = requests.get(f"{BASE_URL}/user-details/", headers=headers)
            if user_response.status_code == 200:
                user_data = user_response.json()
                print(f"   👤 User: {user_data['username']}")
                print(f"   📧 Email: {user_data['email']}")
                print(f"   👑 Role: {user_data['role']}")
        else:
            print(f"❌ Email login failed: {response2.status_code}")
            print(f"   Response: {response2.text}")
            
    except Exception as e:
        print(f"❌ Email login error: {e}")

if __name__ == "__main__":
    test_login_methods()
    
    print("\n" + "="*60)
    print("🎯 FOR FRONTEND LOGIN USE:")
    print("   📧 Email: admin@example.com")
    print("   🔑 Password: admin123")
    print("="*60)