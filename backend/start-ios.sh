#!/bin/bash

# Fortune App iOS Backend Startup Script

echo "🍎 Starting Fortune App iOS Backend..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from template..."
    cp env.example .env
    echo "📝 Please edit .env file with your actual values:"
    echo "   - MONGODB_URI"
    echo "   - JWT_SECRET"
    echo "   - OPENAI_API_KEY (optional)"
    echo ""
    echo "Then run this script again."
    exit 1
fi

# Check if node_modules exists
if [ ! -d node_modules ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check if MongoDB is running
echo "🔍 Checking MongoDB connection..."
if ! nc -z localhost 27017 2>/dev/null; then
    echo "⚠️  MongoDB is not running. Please start MongoDB first:"
    echo "   brew services start mongodb-community"
    echo "   or"
    echo "   mongod"
    echo ""
    echo "Then run this script again."
    exit 1
fi

echo "🚀 Starting Fortune App iOS Backend Server..."
echo ""
echo "📱 iOS API Endpoints:"
echo "   • Health Check: http://localhost:5000/api/health"
echo "   • iOS API: http://localhost:5000/api/ios"
echo "   • Quick Readings: http://localhost:5000/api/ios/fortune/quick"
echo "   • Enhanced Readings: http://localhost:5000/api/ios/fortune/enhanced"
echo "   • Reading History: http://localhost:5000/api/ios/readings"
echo "   • iOS Settings: http://localhost:5000/api/ios/settings"
echo ""
echo "🔗 Deep Links: http://localhost:5000/api/deep-link"
echo ""

# Start the iOS-optimized server
npm run ios














