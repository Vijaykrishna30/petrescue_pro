#!/usr/bin/env python3
"""
Pet Rescue Pro - Project Startup Script
Starts both backend and frontend servers
"""

import subprocess
import sys
import os
import time
import webbrowser
from pathlib import Path

def print_banner():
    """Print project banner"""
    print("🎉" + "="*60 + "🎉")
    print("🐾" + " "*20 + "PET RESCUE PRO" + " "*20 + "🐾")
    print("🎉" + "="*60 + "🎉")
    print()
    print("🚀 Starting your complete Pet Rescue Pro application...")
    print("✨ Features: Admin Dashboard, User Management, Stories, Reports")
    print()

def check_requirements():
    """Check if required tools are available"""
    print("🔍 Checking requirements...")
    
    # Check Python
    try:
        python_version = sys.version.split()[0]
        print(f"✅ Python: {python_version}")
    except:
        print("❌ Python not found")
        return False
    
    # Check if we're in the right directory
    if not Path("manage.py").exists():
        print("❌ Not in the correct directory (manage.py not found)")
        print("   Please run this from the pet_rescue_pro directory")
        return False
    
    print("✅ Project directory confirmed")
    return True

def start_backend():
    """Start Django backend"""
    print("\n🔧 Starting Django Backend...")
    
    try:
        # Run migrations first
        print("📦 Running database migrations...")
        subprocess.run([sys.executable, 'manage.py', 'migrate'], 
                      check=True, capture_output=True)
        print("✅ Database migrations completed")
        
        # Start Django server
        print("🚀 Starting Django server at http://127.0.0.1:8000...")
        backend_process = subprocess.Popen(
            [sys.executable, 'manage.py', 'runserver'],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        
        # Wait a moment for server to start
        time.sleep(3)
        
        if backend_process.poll() is None:
            print("✅ Django backend started successfully!")
            return backend_process
        else:
            print("❌ Failed to start Django backend")
            return None
            
    except subprocess.CalledProcessError as e:
        print(f"❌ Backend error: {e}")
        return None
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return None

def start_frontend():
    """Start React frontend"""
    print("\n⚛️  Starting React Frontend...")
    
    frontend_dir = Path("frontend")
    if not frontend_dir.exists():
        print("❌ Frontend directory not found")
        return None
    
    try:
        # Check if node_modules exists
        node_modules = frontend_dir / "node_modules"
        if not node_modules.exists():
            print("📦 Installing frontend dependencies...")
            subprocess.run(['npm', 'install'], cwd=frontend_dir, check=True)
            print("✅ Dependencies installed")
        
        # Start React dev server
        print("🚀 Starting React dev server at http://localhost:5173...")
        frontend_process = subprocess.Popen(
            ['npm', 'run', 'dev'],
            cwd=frontend_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        
        # Wait for frontend to start
        time.sleep(5)
        
        if frontend_process.poll() is None:
            print("✅ React frontend started successfully!")
            return frontend_process
        else:
            print("❌ Failed to start React frontend")
            return None
            
    except subprocess.CalledProcessError as e:
        print(f"❌ Frontend error: {e}")
        return None
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return None

def show_access_info():
    """Show access information"""
    print("\n" + "🎯" + "="*58 + "🎯")
    print("🌐 YOUR PET RESCUE PRO APPLICATION IS READY!")
    print("🎯" + "="*58 + "🎯")
    print()
    print("📱 MAIN APPLICATION:")
    print("   🏠 Homepage: http://localhost:5173")
    print("   🔐 Login: http://localhost:5173/login")
    print()
    print("👤 QUICK LOGIN OPTIONS:")
    print("   👤 User Login: vij@gmail.com / password123")
    print("   👑 Admin Login: admin@example.com / admin123")
    print()
    print("🎯 KEY FEATURES TO TEST:")
    print("   📊 Admin Dashboard: Full management interface")
    print("   👥 User Management: 17 users to manage")
    print("   📈 System Reports: Analytics and statistics")
    print("   💖 Community Stories: 4 stories to view")
    print("   🐾 Pet Management: 13 pets in system")
    print()
    print("⚠️  KEEP THIS TERMINAL OPEN - Press Ctrl+C to stop servers")
    print("🎯" + "="*58 + "🎯")

def open_browser():
    """Open browser to the application"""
    try:
        time.sleep(2)
        webbrowser.open("http://localhost:5173")
        print("🌐 Opening browser to your application...")
    except:
        print("💡 Manually open: http://localhost:5173")

def main():
    """Main startup function"""
    print_banner()
    
    # Check requirements
    if not check_requirements():
        print("\n❌ Requirements check failed. Please fix the issues above.")
        return
    
    # Start backend
    backend_process = start_backend()
    if not backend_process:
        print("\n❌ Failed to start backend. Please check the errors above.")
        return
    
    # Start frontend
    frontend_process = start_frontend()
    if not frontend_process:
        print("\n❌ Failed to start frontend. Please check the errors above.")
        if backend_process:
            backend_process.terminate()
        return
    
    # Show access information
    show_access_info()
    
    # Open browser
    open_browser()
    
    # Keep servers running
    try:
        while True:
            time.sleep(1)
            # Check if processes are still running
            if backend_process.poll() is not None:
                print("\n❌ Backend process stopped unexpectedly")
                break
            if frontend_process.poll() is not None:
                print("\n❌ Frontend process stopped unexpectedly")
                break
    except KeyboardInterrupt:
        print("\n\n🛑 Shutting down servers...")
        if frontend_process:
            frontend_process.terminate()
        if backend_process:
            backend_process.terminate()
        print("✅ Servers stopped successfully")
        print("🎉 Thank you for using Pet Rescue Pro!")

if __name__ == "__main__":
    main()