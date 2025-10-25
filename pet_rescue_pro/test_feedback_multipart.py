#!/usr/bin/env python3
"""
Test feedback API with multipart data
"""
import requests

BASE_URL = "http://127.0.0.1:8000/api"

def test_feedback_multipart():
    """Test feedback API with multipart data"""
    print("=== Testing Feedback API with Multipart ===")
    
    # Login
    login_data = {
        "username": "syambabu@gmail.com",
        "password": "password123"
    }
    
    response = requests.post(f"{BASE_URL}/auth/token/", json=login_data)
    if response.status_code != 200:
        print("❌ Login failed:", response.text)
        return
    
    token = response.json().get('access')
    headers = {"Authorization": f"Bearer {token}"}
    
    print("✅ Login successful")
    
    # Test GET feedback
    print("\n1. Testing GET /feedback/")
    response = requests.get(f"{BASE_URL}/feedback/", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        stories = response.json()
        print(f"✅ Found {len(stories)} stories")
    else:
        print(f"❌ Failed: {response.text}")
    
    # Test POST feedback with multipart data
    print("\n2. Testing POST /feedback/ with multipart data")
    story_data = {
        "title": "My Amazing Pet Rescue Story - Multipart Test",
        "description": "This is a heartwarming story about how I rescued my beloved pet using multipart form data. It was a cold winter day when I found this little furry friend abandoned on the street. After taking care of it, we became best friends forever!",
        "is_anonymous": "false"
    }
    
    response = requests.post(f"{BASE_URL}/feedback/", data=story_data, headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 201:
        print("✅ Story posted successfully with multipart!")
        story = response.json().get('story', {})
        print(f"Story ID: {story.get('id')}")
        print(f"Story Title: {story.get('title')}")
    else:
        print(f"❌ Failed: {response.text}")

if __name__ == "__main__":
    test_feedback_multipart()