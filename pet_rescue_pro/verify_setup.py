#!/usr/bin/env python3
"""
Verify that all components are properly set up
"""

import os
import json
from pathlib import Path

def check_backend_files():
    """Check if all backend files exist"""
    print("🔍 Checking Backend Files...")
    
    required_files = [
        "manage.py",
        "pet_rescue_app/models.py",
        "pet_rescue_app/views.py",
        "pet_rescue_app/urls.py",
        "pet_rescue_app/serializers.py",
    ]
    
    missing_files = []
    for file_path in required_files:
        if not Path(file_path).exists():
            missing_files.append(file_path)
        else:
            print(f"   ✅ {file_path}")
    
    if missing_files:
        print(f"   ❌ Missing files: {missing_files}")
        return False
    
    return True

def check_frontend_files():
    """Check if all frontend files exist"""
    print("\n🔍 Checking Frontend Files...")
    
    required_files = [
        "frontend/package.json",
        "frontend/src/App.tsx",
        "frontend/src/pages/AdminDashboard.tsx",
        "frontend/src/pages/Feedback.tsx",
        "frontend/src/components/TopNav.tsx",
        "frontend/src/lib/api.ts",
    ]
    
    missing_files = []
    for file_path in required_files:
        if not Path(file_path).exists():
            missing_files.append(file_path)
        else:
            print(f"   ✅ {file_path}")
    
    if missing_files:
        print(f"   ❌ Missing files: {missing_files}")
        return False
    
    return True

def check_package_json():
    """Check frontend dependencies"""
    print("\n🔍 Checking Frontend Dependencies...")
    
    package_json_path = Path("frontend/package.json")
    if not package_json_path.exists():
        print("   ❌ package.json not found")
        return False
    
    try:
        with open(package_json_path, 'r') as f:
            package_data = json.load(f)
        
        required_deps = [
            "react",
            "react-router-dom",
            "axios",
            "framer-motion",
            "react-hook-form",
            "yup",
            "recharts",
            "react-toastify",
            "tailwindcss"
        ]
        
        dependencies = {**package_data.get('dependencies', {}), **package_data.get('devDependencies', {})}
        
        missing_deps = []
        for dep in required_deps:
            if dep in dependencies:
                print(f"   ✅ {dep}: {dependencies[dep]}")
            else:
                missing_deps.append(dep)
        
        if missing_deps:
            print(f"   ❌ Missing dependencies: {missing_deps}")
            return False
        
        return True
        
    except Exception as e:
        print(f"   ❌ Error reading package.json: {e}")
        return False

def check_routes():
    """Check if routes are properly configured"""
    print("\n🔍 Checking Routes Configuration...")
    
    app_tsx_path = Path("frontend/src/App.tsx")
    if not app_tsx_path.exists():
        print("   ❌ App.tsx not found")
        return False
    
    try:
        with open(app_tsx_path, 'r') as f:
            app_content = f.read()
        
        required_routes = [
            "/admin/dashboard",
            "/feedback",
            "AdminDashboard",
            "Feedback"
        ]
        
        missing_routes = []
        for route in required_routes:
            if route in app_content:
                print(f"   ✅ {route} found in routes")
            else:
                missing_routes.append(route)
        
        if missing_routes:
            print(f"   ❌ Missing routes: {missing_routes}")
            return False
        
        return True
        
    except Exception as e:
        print(f"   ❌ Error reading App.tsx: {e}")
        return False

def check_api_endpoints():
    """Check if API endpoints are configured"""
    print("\n🔍 Checking API Configuration...")
    
    api_ts_path = Path("frontend/src/lib/api.ts")
    if not api_ts_path.exists():
        print("   ❌ api.ts not found")
        return False
    
    try:
        with open(api_ts_path, 'r') as f:
            api_content = f.read()
        
        required_endpoints = [
            "getFeedback",
            "submitFeedback",
            "getAdminDashboard",
            "updateReportStatus"
        ]
        
        missing_endpoints = []
        for endpoint in required_endpoints:
            if endpoint in api_content:
                print(f"   ✅ {endpoint} endpoint configured")
            else:
                missing_endpoints.append(endpoint)
        
        if missing_endpoints:
            print(f"   ❌ Missing endpoints: {missing_endpoints}")
            return False
        
        return True
        
    except Exception as e:
        print(f"   ❌ Error reading api.ts: {e}")
        return False

def main():
    print("🔍 Pet Rescue Pro - Setup Verification")
    print("=" * 50)
    
    checks = [
        check_backend_files(),
        check_frontend_files(),
        check_package_json(),
        check_routes(),
        check_api_endpoints()
    ]
    
    print("\n" + "=" * 50)
    
    if all(checks):
        print("✅ All components are properly set up!")
        print("\n🚀 Ready to start the application:")
        print("   Option 1: python start_app.py (automated)")
        print("   Option 2: Manual startup:")
        print("     - Backend: python manage.py runserver")
        print("     - Frontend: cd frontend && npm run dev")
        print("\n🔐 Admin credentials:")
        print("   Username: admin")
        print("   Password: admin123")
    else:
        print("❌ Some components are missing or misconfigured")
        print("   Please check the errors above and fix them")

if __name__ == "__main__":
    main()