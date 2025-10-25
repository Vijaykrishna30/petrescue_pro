#!/usr/bin/env python3
"""
Start frontend with debug information
"""

import subprocess
import sys
import os
import time
import requests
from pathlib import Path

def check_node_modules():
    """Check if node_modules exists"""
    frontend_dir = Path("frontend")
    node_modules = frontend_dir / "node_modules"
    
    if not node_modules.exists():
        print("📦 Installing dependencies...")
        try:
            subprocess.run(['npm', 'install'], cwd=frontend_dir, check=True)
            print("✅ Dependencies installed")
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to install dependencies: {e}")
            return False
    else:
        print("✅ Dependencies already installed")
    
    return True

def start_dev_server():
    """Start the development server with output"""
    print("🚀 Starting development server...")
    
    frontend_dir = Path("frontend")
    
    try:
        # Start the dev server
        process = subprocess.Popen(
            ['npm', 'run', 'dev'],
            cwd=frontend_dir,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            universal_newlines=True,
            bufsize=1
        )
        
        print("📄 Development server output:")
        print("-" * 50)
        
        # Read output line by line
        server_ready = False
        for line in iter(process.stdout.readline, ''):
            print(line.rstrip())
            
            # Check if server is ready
            if 'Local:' in line or 'localhost:5173' in line:
                server_ready = True
                print("✅ Server appears to be ready!")
                break
            
            # Check for errors
            if 'error' in line.lower() or 'failed' in line.lower():
                print(f"❌ Potential error detected: {line.rstrip()}")
        
        if server_ready:
            print("\n🎉 Frontend should now be accessible at http://localhost:5173")
            print("🔐 Admin login: admin / admin123")
            print("📊 Admin dashboard: http://localhost:5173/admin/dashboard")
            
            # Test if server is actually accessible
            time.sleep(2)
            try:
                response = requests.get("http://localhost:5173", timeout=5)
                print(f"✅ Server confirmed accessible (status: {response.status_code})")
            except:
                print("⚠️  Server may not be fully ready yet, try refreshing the browser")
        
        # Keep the process running
        print("\n⚠️  Keep this terminal open to keep the server running")
        print("Press Ctrl+C to stop the server")
        
        try:
            process.wait()
        except KeyboardInterrupt:
            print("\n🛑 Stopping development server...")
            process.terminate()
            
    except FileNotFoundError:
        print("❌ npm not found. Please install Node.js and npm")
        return False
    except Exception as e:
        print(f"❌ Error starting dev server: {e}")
        return False

def main():
    print("🚀 Frontend Debug Startup")
    print("=" * 50)
    
    # Check if we're in the right directory
    if not Path("frontend").exists():
        print("❌ frontend directory not found")
        print("   Make sure you're running this from the pet_rescue_pro directory")
        return
    
    # Check dependencies
    if not check_node_modules():
        return
    
    # Start dev server
    start_dev_server()

if __name__ == "__main__":
    main()