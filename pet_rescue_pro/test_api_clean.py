#!/usr/bin/env python3
"""
Simple script to test the Pet Rescue API endpoints
"""
import requests
import json
import time

BASE_URL = "http://127.0.0.1:8000/api"

def test_registration():
    """Test user registration"""
    print("Testing registration...")
    
    # Test with a new user (change email each time)
    timestamp = int(time.time())
    data = {
        "email": f"testuser_{timestamp}@example.com",
        "password": "password123",
        "phone": "1234567890",
        "address": "Test Address"
    }
    
    response = requests.post(f"{BASE_URL}/auth/register/", json=data)
    print(f"Registration Status: {response.status_code}")
    print(f"Registration Response: {response.text}")
    return response.status_code == 201, data["email"]

def test_login(email=None):
    """Test user login"""
    print("\nTesting login...")
    
    # Test with existing user or provided email
    test_email = email or "syambabu@gmail.com"
    data = {
        "username": test_email,
        "password": "password123"
    }
    
    response = requests.post(f"{BASE_URL}/auth/token/", json=data)
    print(f"Login Status: {response.status_code}")
    print(f"Login Response: {response.text}")
    
    if response.status_code == 200:
        return response.json().get('access')
    return None

def test_user_details(token):
    """Test getting user details"""
    print("\nTesting user details...")
    
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/user-details/", headers=headers)
    print(f"User Details Status: {response.status_code}")
    print(f"User Details Response: {response.text}")

def test_pets(token):
    """Test pet-related endpoints"""
    print("\nTesting pet endpoints...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test getting user's pets
    response = requests.get(f"{BASE_URL}/pets/my/", headers=headers)
    print(f"My Pets Status: {response.status_code}")
    print(f"My Pets Response: {response.text}")
    
    # Test creating a pet
    pet_data = {
        "name": "Test Pet",
        "pet_type": "Dog",
        "breed": "Labrador",
        "age": 3,
        "color": "Brown",
        "location": "Test Location",
        "pet_status": "found",
        "is_vaccinated": True
    }
    
    response = requests.post(f"{BASE_URL}/pets/", data=pet_data, headers=headers)
    print(f"Create Pet Status: {response.status_code}")
    print(f"Create Pet Response: {response.text}")
    
    if response.status_code == 201:
        pet_id = response.json().get('id')
        if pet_id:
            # Test getting pet details
            response = requests.get(f"{BASE_URL}/pet/{pet_id}/details/", headers=headers)
            print(f"Pet Details Status: {response.status_code}")
            print(f"Pet Details Response: {response.text}")

def test_feedback():
    """Test feedback endpoint"""
    print("\nTesting feedback endpoint...")
    
    # First login to get token
    login_data = {
        "username": "syambabu@gmail.com",
        "password": "password123"
    }
    
    response = requests.post(f"{BASE_URL}/auth/token/", json=login_data)
    if response.status_code == 200:
        token = response.json().get('access')
        headers = {"Authorization": f"Bearer {token}"}
        
        feedback_data = {
            "subject": "Test Feedback",
            "message": "This is a test feedback message"
        }
        
        response = requests.post(f"{BASE_URL}/feedback/", json=feedback_data, headers=headers)
        print(f"Feedback Status: {response.status_code}")
        print(f"Feedback Response: {response.text}")
    else:
        print("Failed to login for feedback test")

def main():
    print("=== Pet Rescue API Test ===")
    
    # Test registration
    reg_success, new_email = test_registration()
    
    # Test login
    token = test_login()
    
    if token:
        print(f"\nLogin successful! Token: {token[:50]}...")
        test_user_details(token)
        test_pets(token)
    else:
        print("\nLogin failed!")
    
    # Test feedback
    test_feedback()

if __name__ == "__main__":
    main()