#!/usr/bin/env python3
"""
Test script for favorites API endpoints
"""
import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_favorites_api():
    """Test the favorites API endpoints"""
    print("=== Testing Favorites API ===")
    
    # First login to get token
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
    
    # Test getting favorites (should be empty initially)
    print("\n1. Testing GET /pets/favourites/")
    response = requests.get(f"{BASE_URL}/pets/favourites/", headers=headers)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")
    
    if response.status_code == 200:
        print("✅ GET favorites endpoint working")
        favorites = response.json()
        print(f"Current favorites count: {len(favorites)}")
    else:
        print("❌ GET favorites failed")
        return
    
    # Test adding a favorite (need a pet ID first)
    print("\n2. Getting available pets...")
    response = requests.get(f"{BASE_URL}/pets/", headers=headers)
    if response.status_code == 200:
        pets = response.json()
        if pets:
            pet_id = pets[0]['id']
            print(f"Found pet ID: {pet_id}")
            
            # Test adding to favorites
            print(f"\n3. Testing POST /pets/favourites/ with pet_id={pet_id}")
            response = requests.post(f"{BASE_URL}/pets/favourites/", 
                                   json={"pet_id": pet_id}, 
                                   headers=headers)
            print(f"Status: {response.status_code}")
            print(f"Response: {response.text}")
            
            if response.status_code == 201:
                print("✅ POST favorites endpoint working")
                favorite_id = response.json().get('id')
                
                # Test removing from favorites
                if favorite_id:
                    print(f"\n4. Testing DELETE /pets/favourites/{favorite_id}/")
                    response = requests.delete(f"{BASE_URL}/pets/favourites/{favorite_id}/", 
                                             headers=headers)
                    print(f"Status: {response.status_code}")
                    print(f"Response: {response.text}")
                    
                    if response.status_code == 200:
                        print("✅ DELETE favorites endpoint working")
                    else:
                        print("❌ DELETE favorites failed")
            else:
                print("❌ POST favorites failed")
        else:
            print("No pets available to test with")
    else:
        print("Failed to get pets")

if __name__ == "__main__":
    test_favorites_api()