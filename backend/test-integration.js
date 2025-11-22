#!/usr/bin/env node

// Simple test script to verify backend integration
const http = require('http');

const BASE_URL = 'http://localhost:5000';

// Test functions
async function testHealthCheck() {
  console.log('🔍 Testing health check...');
  try {
    const response = await fetch(`${BASE_URL}/api/health`);
    const data = await response.json();
    console.log('✅ Health check passed:', data.status);
    return true;
  } catch (error) {
    console.log('❌ Health check failed:', error.message);
    return false;
  }
}

async function testQueueStats() {
  console.log('📊 Testing queue statistics...');
  try {
    const response = await fetch(`${BASE_URL}/api/fortune-batch/queue/stats`);
    const data = await response.json();
    console.log('✅ Queue stats retrieved:', data.success);
    console.log('📈 Queue Status:', {
      tarot: data.stats.tarot.queueLength,
      horoscope: data.stats.horoscope.queueLength,
      numerology: data.stats.numerology.queueLength,
      aiChat: data.stats.aiChat.queueLength
    });
    return true;
  } catch (error) {
    console.log('❌ Queue stats failed:', error.message);
    return false;
  }
}

async function testBatchAPI() {
  console.log('🚀 Testing batch API endpoints...');
  
  const endpoints = [
    '/api/fortune-batch/tarot/batch',
    '/api/fortune-batch/horoscope/batch',
    '/api/fortune-batch/ai-chat/batch',
    '/api/fortune-batch/numerology/batch'
  ];

  let successCount = 0;
  
  for (const endpoint of endpoints) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token' // This will fail auth, but endpoint exists
        },
        body: JSON.stringify({ test: true })
      });
      
      // We expect 401 (unauthorized) which means endpoint exists
      if (response.status === 401) {
        console.log(`✅ ${endpoint} - endpoint exists`);
        successCount++;
      } else {
        console.log(`⚠️  ${endpoint} - unexpected status: ${response.status}`);
      }
    } catch (error) {
      console.log(`❌ ${endpoint} - error:`, error.message);
    }
  }
  
  return successCount === endpoints.length;
}

async function runTests() {
  console.log('🧪 Starting Backend Integration Tests...\n');
  
  const tests = [
    { name: 'Health Check', fn: testHealthCheck },
    { name: 'Queue Statistics', fn: testQueueStats },
    { name: 'Batch API Endpoints', fn: testBatchAPI }
  ];
  
  let passedTests = 0;
  
  for (const test of tests) {
    console.log(`\n--- ${test.name} ---`);
    const passed = await test.fn();
    if (passed) {
      passedTests++;
      console.log(`✅ ${test.name} PASSED`);
    } else {
      console.log(`❌ ${test.name} FAILED`);
    }
  }
  
  console.log(`\n📊 Test Results: ${passedTests}/${tests.length} tests passed`);
  
  if (passedTests === tests.length) {
    console.log('🎉 All tests passed! Your backend integration is working correctly.');
    console.log('\n🚀 Next steps:');
    console.log('1. Start your server: npm run dev');
    console.log('2. Test with real requests using the API documentation');
    console.log('3. Monitor queue statistics for performance');
  } else {
    console.log('⚠️  Some tests failed. Check the error messages above.');
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure the server is running: npm run dev');
    console.log('2. Check if all dependencies are installed: npm install');
    console.log('3. Verify MongoDB is running');
  }
}

// Run tests
runTests().catch(console.error);














