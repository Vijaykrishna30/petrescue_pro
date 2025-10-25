#!/usr/bin/env python3
"""
Step 1: Test if frontend is running and accessible
"""

import requests
import time

def test_frontend_running():
    """Test if frontend is accessible"""
    print("🔍 Step 1: Testing if frontend is running...")
    
    frontend_url = "http://localhost:5173"
    
    try:
        response = requests.get(frontend_url, timeout=10)
        if response.status_code == 200:
            print("✅ Frontend is running and accessible!")
            print(f"   📍 URL: {frontend_url}")
            print(f"   📄 Status: {response.status_code}")
            print(f"   📦 Content-Type: {response.headers.get('content-type', 'unknown')}")
            return True
        else:
            print(f"❌ Frontend returned status: {response.status_code}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ Frontend is not accessible")
        print("   💡 Make sure to run: npx vite (in frontend directory)")
        return False
    except Exception as e:
        print(f"❌ Error testing frontend: {e}")
        return False

if __name__ == "__main__":
    test_frontend_running()