#!/bin/bash

# Fortune App Backend Startup Script

echo "🔮 Starting Fortune App Backend..."

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from template..."
    cp env.example .env
    echo "📝 Please edit .env file with your actual values before running again."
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
    exit 1
fi

# Check if Redis is running (optional)
echo "🔍 Checking Redis connection..."
if ! nc -z localhost 6379 2>/dev/null; then
    echo "⚠️  Redis is not running. Starting without Redis caching..."
    echo "   To enable Redis: brew services start redis"
fi

# Build TypeScript
echo "🔨 Building TypeScript..."
npm run build

# Start the server
echo "🚀 Starting Fortune App Backend Server..."
npm run start














