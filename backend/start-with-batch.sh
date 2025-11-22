#!/bin/bash

# Fortune App Backend with Batch System Startup Script

echo "🔮 Starting Fortune App Backend with Batch System..."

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

# Check if Redis is running (optional)
echo "🔍 Checking Redis connection..."
if ! nc -z localhost 6379 2>/dev/null; then
    echo "⚠️  Redis is not running. Starting without Redis caching..."
    echo "   To enable Redis: brew services start redis"
    echo ""
fi

echo "🚀 Starting Fortune App Backend Server..."
echo ""
echo "📡 Available APIs:"
echo "   • Health Check: http://localhost:5000/api/health"
echo "   • Original Fortune: http://localhost:5000/api/fortune/*"
echo "   • Batch Fortune: http://localhost:5000/api/fortune-batch/*"
echo "   • Queue Stats: http://localhost:5000/api/fortune-batch/queue/stats"
echo ""
echo "🧪 Test Integration:"
echo "   node test-integration.js"
echo ""

# Start the server in development mode
npm run dev














