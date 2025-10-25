// Simple test to check if frontend dev server can start
const { spawn } = require('child_process');
const http = require('http');

console.log('🚀 Testing Frontend Development Server...');

// Start the dev server
const devServer = spawn('npm', ['run', 'dev'], {
    cwd: './frontend',
    stdio: 'pipe'
});

let serverStarted = false;

devServer.stdout.on('data', (data) => {
    const output = data.toString();
    console.log('📄 Dev Server Output:', output);
    
    // Check if server started
    if (output.includes('Local:') || output.includes('localhost:5173')) {
        console.log('✅ Dev server appears to be starting...');
        serverStarted = true;
        
        // Test if server is accessible
        setTimeout(() => {
            testServerAccess();
        }, 3000);
    }
});

devServer.stderr.on('data', (data) => {
    const error = data.toString();
    console.log('❌ Dev Server Error:', error);
});

devServer.on('close', (code) => {
    console.log(`🛑 Dev server exited with code ${code}`);
});

function testServerAccess() {
    console.log('🔍 Testing server access...');
    
    const req = http.get('http://localhost:5173', (res) => {
        console.log(`✅ Server accessible! Status: ${res.statusCode}`);
        console.log('🎉 Frontend is working!');
        
        // Kill the server
        devServer.kill();
        process.exit(0);
    });
    
    req.on('error', (err) => {
        console.log('❌ Server not accessible:', err.message);
        devServer.kill();
        process.exit(1);
    });
    
    req.setTimeout(5000, () => {
        console.log('❌ Server access timeout');
        devServer.kill();
        process.exit(1);
    });
}

// Timeout after 30 seconds
setTimeout(() => {
    if (!serverStarted) {
        console.log('❌ Dev server failed to start within 30 seconds');
        devServer.kill();
        process.exit(1);
    }
}, 30000);