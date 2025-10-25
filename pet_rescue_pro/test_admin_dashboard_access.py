#!/usr/bin/env python3
"""
Test admin dashboard access step by step
"""

import requests
import json
import subprocess
import time
import os
from pathlib import Path

BASE_URL = "http://127.0.0.1:8000/api"
FRONTEND_URL = "http://127.0.0.1:5173"

def test_backend_running():
    """Check if backend is running"""
    print("🔍 Checking if backend is running...")
    try:
        response = requests.get(f"{BASE_URL}/", timeout=5)
        print("✅ Backend is running")
        return True
    except requests.exceptions.ConnectionError:
        print("❌ Backend is not running")
        print("   💡 Start with: python manage.py runserver")
        return False
    except Exception as e:
        print(f"❌ Backend error: {e}")
        return False

def test_admin_api():
    """Test admin API endpoints"""
    print("\n🔐 Testing Admin API...")
    
    # Login
    try:
        login_response = requests.post(f"{BASE_URL}/auth/token/", json={
            "username": "admin",
            "password": "admin123"
        })
        
        if login_response.status_code != 200:
            print(f"❌ Admin login failed: {login_response.text}")
            return False
        
        token = login_response.json()['access']
        print("✅ Admin login successful")
        
        # Test dashboard endpoint
        headers = {"Authorization": f"Bearer {token}"}
        dashboard_response = requests.get(f"{BASE_URL}/admin/dashboard/", headers=headers)
        
        if dashboard_response.status_code != 200:
            print(f"❌ Admin dashboard API failed: {dashboard_response.text}")
            return False
        
        data = dashboard_response.json()
        print("✅ Admin dashboard API working")
        print(f"   📊 Data: {data.get('total_pets', 0)} pets, {data.get('total_users', 0)} users")
        return True
        
    except Exception as e:
        print(f"❌ Admin API error: {e}")
        return False

def check_frontend_files():
    """Check if frontend files exist"""
    print("\n📁 Checking Frontend Files...")
    
    files_to_check = [
        "frontend/src/pages/AdminDashboard.tsx",
        "frontend/src/App.tsx",
        "frontend/src/components/TopNav.tsx",
        "frontend/package.json"
    ]
    
    all_exist = True
    for file_path in files_to_check:
        if Path(file_path).exists():
            print(f"✅ {file_path}")
        else:
            print(f"❌ {file_path} - MISSING")
            all_exist = False
    
    return all_exist

def check_admin_dashboard_component():
    """Check AdminDashboard component content"""
    print("\n🔍 Checking AdminDashboard Component...")
    
    admin_file = Path("frontend/src/pages/AdminDashboard.tsx")
    if not admin_file.exists():
        print("❌ AdminDashboard.tsx does not exist")
        return False
    
    try:
        content = admin_file.read_text()
        
        # Check for key elements
        checks = [
            ("React import", "import React"),
            ("useAuth hook", "useAuth"),
            ("apiHelpers", "apiHelpers"),
            ("Dashboard stats", "DashboardStats"),
            ("Export default", "export default AdminDashboard")
        ]
        
        all_good = True
        for check_name, check_text in checks:
            if check_text in content:
                print(f"✅ {check_name}")
            else:
                print(f"❌ {check_name} - MISSING")
                all_good = False
        
        return all_good
        
    except Exception as e:
        print(f"❌ Error reading AdminDashboard.tsx: {e}")
        return False

def check_routes():
    """Check if routes are configured"""
    print("\n🛣️  Checking Routes...")
    
    app_file = Path("frontend/src/App.tsx")
    if not app_file.exists():
        print("❌ App.tsx does not exist")
        return False
    
    try:
        content = app_file.read_text()
        
        checks = [
            ("AdminDashboard import", "import AdminDashboard"),
            ("Admin route", "/admin/dashboard"),
            ("AdminDashboard component", "<AdminDashboard />")
        ]
        
        all_good = True
        for check_name, check_text in checks:
            if check_text in content:
                print(f"✅ {check_name}")
            else:
                print(f"❌ {check_name} - MISSING")
                all_good = False
        
        return all_good
        
    except Exception as e:
        print(f"❌ Error reading App.tsx: {e}")
        return False

def test_frontend_running():
    """Check if frontend is running"""
    print("\n🌐 Checking Frontend...")
    
    try:
        response = requests.get(FRONTEND_URL, timeout=5)
        print("✅ Frontend is running")
        
        # Try to access admin dashboard route
        admin_response = requests.get(f"{FRONTEND_URL}/admin/dashboard", timeout=5)
        print(f"✅ Admin dashboard route accessible (status: {admin_response.status_code})")
        return True
        
    except requests.exceptions.ConnectionError:
        print("❌ Frontend is not running")
        print("   💡 Start with: cd frontend && npm run dev")
        return False
    except Exception as e:
        print(f"❌ Frontend error: {e}")
        return False

def suggest_solutions():
    """Suggest solutions based on findings"""
    print("\n💡 Troubleshooting Steps:")
    print("1. Make sure backend is running:")
    print("   cd pet_rescue_pro")
    print("   python manage.py runserver")
    print()
    print("2. Make sure frontend is running:")
    print("   cd pet_rescue_pro/frontend")
    print("   npm install  # if needed")
    print("   npm run dev")
    print()
    print("3. Login as admin:")
    print("   Username: admin")
    print("   Password: admin123")
    print()
    print("4. Access admin dashboard:")
    print("   http://localhost:5173/admin/dashboard")
    print("   OR click your profile → 'Admin Dashboard'")

def main():
    print("🔍 Admin Dashboard Troubleshooting")
    print("=" * 50)
    
    # Run all checks
    backend_ok = test_backend_running()
    admin_api_ok = test_admin_api() if backend_ok else False
    files_ok = check_frontend_files()
    component_ok = check_admin_dashboard_component()
    routes_ok = check_routes()
    frontend_ok = test_frontend_running()
    
    print("\n" + "=" * 50)
    print("📋 Summary:")
    print(f"   Backend Running: {'✅' if backend_ok else '❌'}")
    print(f"   Admin API: {'✅' if admin_api_ok else '❌'}")
    print(f"   Frontend Files: {'✅' if files_ok else '❌'}")
    print(f"   AdminDashboard Component: {'✅' if component_ok else '❌'}")
    print(f"   Routes Configuration: {'✅' if routes_ok else '❌'}")
    print(f"   Frontend Running: {'✅' if frontend_ok else '❌'}")
    
    if all([backend_ok, admin_api_ok, files_ok, component_ok, routes_ok]):
        if frontend_ok:
            print("\n🎉 Everything looks good! Admin dashboard should be accessible.")
            print(f"   🔗 Visit: {FRONTEND_URL}/admin/dashboard")
        else:
            print("\n⚠️  Backend and files are OK, but frontend is not running.")
            print("   Start the frontend to access the admin dashboard.")
    else:
        print("\n❌ Issues found. See details above.")
    
    suggest_solutions()

if __name__ == "__main__":
    main()