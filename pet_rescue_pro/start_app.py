#!/usr/bin/env python3
"""
Startup script to help run both backend and frontend
"""

import subprocess
import sys
import os
import time
import webbrowser
from pathlib import Path

def check_requirements():
    """Check if required tools are available"""
    print("🔍 Checking requirements...")
    
    # Check Python
    try:
        python_version = sys.version
        print(f"✅ Python: {python_version.split()[0]}")
    except:
        print("❌ Python not found")
        return False
    
    # Check Node.js
    try:
        result = subprocess.run(['node', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✅ Node.js: {result.stdout.strip()}")
        else:
            print("❌ Node.js not found")
            return False
    except:
        print("❌ Node.js not found")
        return False
    
    # Check npm
    try:
        result = subprocess.run(['npm', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✅ npm: {result.stdout.strip()}")
        else:
            print("❌ npm not found")
            return False
    except:
        print("❌ npm not found")
        return False
    
    return True

def install_frontend_deps():
    """Install frontend dependencies if needed"""
    frontend_dir = Path("frontend")
    node_modules = frontend_dir / "node_modules"
    
    if not node_modules.exists():
        print("📦 Installing frontend dependencies...")
        try:
            subprocess.run(['npm', 'install'], cwd=frontend_dir, check=True)
            print("✅ Frontend dependencies installed")
        except subprocess.CalledProcessError:
            print("❌ Failed to install frontend dependencies")
            return False
    else:
        print("✅ Frontend dependencies already installed")
    
    return True

def start_backend():
    """Start Django backend"""
    print("🚀 Starting Django backend...")
    try:
        # Run migrations first
        subprocess.run(['python', 'manage.py', 'migrate'], check=True)
        print("✅ Database migrations completed")
        
        # Start server in background
        backend_process = subprocess.Popen(
            ['python', 'manage.py', 'runserver'],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        
        # Wait a moment for server to start
        time.sleep(3)
        
        # Check if server is running
        if backend_process.poll() is None:
            print("✅ Backend server started at http://127.0.0.1:8000")
            return backend_process
        else:
            print("❌ Failed to start backend server")
            return None
            
    except subprocess.CalledProcessError as e:
        print(f"❌ Backend startup error: {e}")
        return None

def start_frontend():
    """Start React frontend"""
    print("🚀 Starting React frontend...")
    frontend_dir = Path("frontend")
    
    try:
        frontend_process = subprocess.Popen(
            ['npm', 'run', 'dev'],
            cwd=frontend_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        
        # Wait for frontend to start
        time.sleep(5)
        
        if frontend_process.poll() is None:
            print("✅ Frontend server started at http://localhost:5173")
            return frontend_process
        else:
            print("❌ Failed to start frontend server")
            return None
            
    except subprocess.CalledProcessError as e:
        print(f"❌ Frontend startup error: {e}")
        return None

def main():
    print("🎉 Pet Rescue Pro - Startup Script")
    print("=" * 50)
    
    # Check requirements
    if not check_requirements():
        print("\n❌ Missing requirements. Please install Python and Node.js")
        return
    
    # Install frontend dependencies
    if not install_frontend_deps():
        print("\n❌ Failed to install frontend dependencies")
        return
    
    print("\n🚀 Starting servers...")
    
    # Start backend
    backend_process = start_backend()
    if not backend_process:
        print("\n❌ Failed to start backend")
        return
    
    # Start frontend
    frontend_process = start_frontend()
    if not frontend_process:
        print("\n❌ Failed to start frontend")
        if backend_process:
            backend_process.terminate()
        return
    
    print("\n" + "=" * 50)
    print("🎉 Both servers are running!")
    print("\n📱 Application URLs:")
    print("   🏠 Home: http://localhost:5173")
    print("   📖 Stories: http://localhost:5173/feedback")
    print("   👨‍💼 Admin: http://localhost:5173/admin/dashboard")
    print("\n🔐 Admin Credentials:")
    print("   Username: admin")
    print("   Password: admin123")
    print("\n⚠️  Press Ctrl+C to stop both servers")
    
    # Open browser
    try:
        webbrowser.open("http://localhost:5173")
    except:
        pass
    
    # Wait for user to stop
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n\n🛑 Stopping servers...")
        if frontend_process:
            frontend_process.terminate()
        if backend_process:
            backend_process.terminate()
        print("✅ Servers stopped")

if __name__ == "__main__":
    main()