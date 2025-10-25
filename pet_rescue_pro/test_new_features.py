#!/usr/bin/env python3
"""
Test script for new feedback/stories and admin dashboard features
"""
import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_feedback_stories():
    """Test the enhanced feedback/stories API"""
    print("=== Testing Feedback/Stories API ===")
    
    # Login to get token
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
    
    # Test GET feedback/stories
    print("\n1. Testing GET /feedback/")
    response = requests.get(f"{BASE_URL}/feedback/", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        stories = response.json()
        print(f"✅ Found {len(stories)} stories")
        if stories:
            print(f"Sample story: {stories[0]['title']}")
    else:
        print(f"❌ Failed: {response.text}")
    
    # Test POST feedback/story
    print("\n2. Testing POST /feedback/")
    story_data = {
        "title": "My Amazing Pet Rescue Story",
        "description": "This is a heartwarming story about how I rescued my beloved pet. It was a cold winter day when I found this little furry friend abandoned on the street. After taking care of it, we became best friends forever!",
        "is_anonymous": False
    }
    
    response = requests.post(f"{BASE_URL}/feedback/", json=story_data, headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 201:
        print("✅ Story posted successfully!")
        story = response.json().get('story', {})
        print(f"Story ID: {story.get('id')}")
    else:
        print(f"❌ Failed: {response.text}")

def test_admin_dashboard():
    """Test the admin dashboard API"""
    print("\n=== Testing Admin Dashboard API ===")
    
    # Login as admin (you might need to create an admin user first)
    login_data = {
        "username": "syambabu@gmail.com",  # Assuming this user is admin
        "password": "password123"
    }
    
    response = requests.post(f"{BASE_URL}/auth/token/", json=login_data)
    if response.status_code != 200:
        print("❌ Admin login failed:", response.text)
        return
    
    token = response.json().get('access')
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test admin dashboard stats
    print("\n1. Testing GET /admin/dashboard/")
    response = requests.get(f"{BASE_URL}/admin/dashboard/", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        stats = response.json()
        print("✅ Admin dashboard stats retrieved!")
        print(f"Total pets: {stats.get('total_pets')}")
        print(f"Total users: {stats.get('total_users')}")
        print(f"Total stories: {stats.get('total_stories')}")
    else:
        print(f"❌ Failed: {response.text}")
    
    # Test admin notifications
    print("\n2. Testing GET /admin/notifications/")
    response = requests.get(f"{BASE_URL}/admin/notifications/", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        notifications = response.json()
        print(f"✅ Found {len(notifications)} admin notifications")
    else:
        print(f"❌ Failed: {response.text}")

if __name__ == "__main__":
    test_feedback_stories()
    test_admin_dashboard()