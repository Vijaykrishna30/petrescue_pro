#!/usr/bin/env python3
"""
Test script to verify frontend-backend connectivity
"""
import requests
import json

def test_backend_health():
    """Test if backend is responding"""
    try:
        response = requests.get("http://127.0.0.1:8000/")
        print(f"Backend Health Status: {response.status_code}")
        print(f"Backend Response: {response.text}")
        return response.status_code == 200
    except Exception as e:
        print(f"Backend connection failed: {e}")
        return False

def test_cors():
    """Test CORS headers"""
    try:
        response = requests.options("http://127.0.0.1:8000/api/auth/token/", 
                                  headers={
                                      'Origin': 'http://localhost:3001',
                                      'Access-Control-Request-Method': 'POST',
                                      'Access-Control-Request-Headers': 'Content-Type,Authorization'
                                  })
        print(f"CORS Preflight Status: {response.status_code}")
        print(f"CORS Headers: {dict(response.headers)}")
        return response.status_code == 200
    except Exception as e:
        print(f"CORS test failed: {e}")
        return False

def test_api_endpoints():
    """Test key API endpoints"""
    endpoints = [
        "/api/auth/token/",
        "/api/auth/register/",
        "/api/pets/",
        "/api/user-details/",
        "/api/feedback/"
    ]
    
    for endpoint in endpoints:
        try:
            response = requests.options(f"http://127.0.0.1:8000{endpoint}")
            print(f"{endpoint}: {response.status_code}")
        except Exception as e:
            print(f"{endpoint}: ERROR - {e}")

def main():
    print("=== Frontend-Backend Connectivity Test ===")
    
    print("\n1. Testing Backend Health...")
    backend_ok = test_backend_health()
    
    print("\n2. Testing CORS...")
    cors_ok = test_cors()
    
    print("\n3. Testing API Endpoints...")
    test_api_endpoints()
    
    print(f"\n=== Summary ===")
    print(f"Backend Health: {'✅' if backend_ok else '❌'}")
    print(f"CORS: {'✅' if cors_ok else '❌'}")

if __name__ == "__main__":
    main()