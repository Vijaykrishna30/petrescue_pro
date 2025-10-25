#!/usr/bin/env python3
"""
Test script to simulate frontend registration request
"""
import requests
import json
import time

BASE_URL = "http://127.0.0.1:8000/api"

def test_frontend_registration():
    """Test registration with frontend-like data"""
    print("Testing frontend-style registration...")
    
    timestamp = int(time.time())
    
    # Simulate frontend registration data
    frontend_data = {
        "username": "",  # Empty username (should use email)
        "email": f"frontend_test_{timestamp}@example.com",
        "password": "password123",
        "confirmPassword": "password123",  # Frontend field name
        "phone": "1234567890",
        "address": "Test Address"
    }
    
    # Transform to backend format (like frontend should do)
    backend_data = {
        **frontend_data,
        "username": frontend_data["username"] or frontend_data["email"],
        "password_confirm": frontend_data["confirmPassword"]
    }
    
    # Remove frontend-specific field
    del backend_data["confirmPassword"]
    
    print("Frontend data:", json.dumps(frontend_data, indent=2))
    print("Backend data:", json.dumps(backend_data, indent=2))
    
    response = requests.post(f"{BASE_URL}/auth/register/", json=backend_data)
    print(f"Registration Status: {response.status_code}")
    print(f"Registration Response: {response.text}")
    
    if response.status_code == 201:
        print("✅ Registration successful!")
        return True
    else:
        print("❌ Registration failed!")
        return False

def test_with_existing_email():
    """Test registration with existing email"""
    print("\nTesting registration with existing email...")
    
    data = {
        "email": "syambabu@gmail.com",  # Existing email
        "password": "password123",
        "password_confirm": "password123"
    }
    
    response = requests.post(f"{BASE_URL}/auth/register/", json=data)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")

if __name__ == "__main__":
    print("=== Frontend Registration Test ===")
    test_frontend_registration()
    test_with_existing_email()