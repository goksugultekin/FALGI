# 🔧 Backend Integration Guide

## 🚀 How to Integrate the Batch System

### Step 1: Environment Setup

Create your `.env` file:
```bash
cp env.example .env
```

Edit `.env` with your values:
```bash
# Server
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/fortune-telling

# JWT Secrets
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_REFRESH_SECRET=your-super-secret-refresh-key

# AI Services (Optional - will use fallbacks if not provided)
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_MODEL=gpt-4

# Email (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### Step 2: Start the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Or production mode
npm run build
npm run start
```

### Step 3: Test the Integration

#### Test Health Check
```bash
curl http://localhost:5000/api/health
```

#### Test Queue Statistics
```bash
curl http://localhost:5000/api/fortune-batch/queue/stats
```

## 📡 API Integration Examples

### 1. Basic Fortune Reading (Original API)
```javascript
// Traditional single request
const response = await fetch('http://localhost:5000/api/fortune/tarot', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    spreadType: '1-card',
    question: 'What does my future hold?'
  })
});
```

### 2. Batch Fortune Reading (New API)
```javascript
// Batched request - more efficient for multiple users
const response = await fetch('http://localhost:5000/api/fortune-batch/tarot/batch', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    spreadType: '1-card',
    question: 'What does my future hold?',
    useAI: true,
    useQueue: true  // Enable batching
  })
});
```

### 3. Multiple Batch Requests (Efficient)
```javascript
// Send multiple requests - they'll be batched automatically
const requests = [
  { spreadType: '1-card', question: 'Question 1' },
  { spreadType: '3-card', question: 'Question 2' },
  { spreadType: '1-card', question: 'Question 3' }
];

// All 3 requests will be batched into 1 GPT call
const promises = requests.map(req => 
  fetch('http://localhost:5000/api/fortune-batch/tarot/batch', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      ...req,
      useAI: true,
      useQueue: true
    })
  })
);

const responses = await Promise.all(promises);
```

## 🔄 Integration Flow

### Frontend Integration
```javascript
// In your React/Vue/Angular app
class FortuneService {
  constructor(baseURL, token) {
    this.baseURL = baseURL;
    this.token = token;
  }

  // Traditional method
  async getTarotReading(data) {
    const response = await fetch(`${this.baseURL}/api/fortune/tarot`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify(data)
    });
    return response.json();
  }

  // Batch method (recommended for multiple requests)
  async getTarotReadingBatch(data) {
    const response = await fetch(`${this.baseURL}/api/fortune-batch/tarot/batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: JSON.stringify({
        ...data,
        useAI: true,
        useQueue: true
      })
    });
    return response.json();
  }

  // Batch multiple requests efficiently
  async getMultipleReadings(requests) {
    const promises = requests.map(req => this.getTarotReadingBatch(req));
    return Promise.all(promises);
  }
}

// Usage
const fortuneService = new FortuneService('http://localhost:5000', userToken);

// Single request
const singleReading = await fortuneService.getTarotReading({
  spreadType: '1-card',
  question: 'What should I focus on?'
});

// Multiple requests (batched automatically)
const multipleReadings = await fortuneService.getMultipleReadings([
  { spreadType: '1-card', question: 'Question 1' },
  { spreadType: '3-card', question: 'Question 2' },
  { spreadType: '1-card', question: 'Question 3' }
]);
```

## 🎯 When to Use Each API

### Use Original API (`/api/fortune/`) when:
- Single user requests
- Immediate response needed
- Simple fortune readings
- Testing/development

### Use Batch API (`/api/fortune-batch/`) when:
- Multiple users making requests
- High-volume usage
- Cost optimization needed
- Production environment

## 📊 Monitoring Integration

### Queue Statistics
```javascript
// Monitor queue performance
async function getQueueStats() {
  const response = await fetch('http://localhost:5000/api/fortune-batch/queue/stats');
  const stats = await response.json();
  
  console.log('Queue Status:', stats.stats);
  // {
  //   tarot: { queueLength: 5, isProcessing: false, oldestRequestAge: 2000 },
  //   horoscope: { queueLength: 3, isProcessing: true, oldestRequestAge: 1500 },
  //   ...
  // }
}
```

### Health Monitoring
```javascript
// Check server health
async function checkHealth() {
  const response = await fetch('http://localhost:5000/api/health');
  const health = await response.json();
  
  console.log('Server Status:', health);
  // {
  //   status: 'ok',
  //   message: 'Fortune Telling API is running',
  //   features: ['ai-integration', 'batch-processing', 'queue-system']
  // }
}
```

## 🚀 Production Deployment

### Environment Variables for Production
```bash
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://your-production-db
REDIS_URL=redis://your-redis-server
OPENAI_API_KEY=your-production-openai-key
JWT_SECRET=your-production-jwt-secret
```

### Docker Integration
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

### Load Balancing
```nginx
upstream fortune_backend {
    server localhost:5000;
    server localhost:5001;
    server localhost:5002;
}

server {
    listen 80;
    location /api/ {
        proxy_pass http://fortune_backend;
    }
}
```

## 🔧 Troubleshooting

### Common Issues

1. **TypeScript Build Errors**
   ```bash
   npm install typescript@latest --save-dev
   npm run build
   ```

2. **MongoDB Connection Issues**
   ```bash
   # Start MongoDB
   brew services start mongodb-community
   # or
   mongod
   ```

3. **Queue Not Processing**
   ```bash
   # Check queue stats
   curl http://localhost:5000/api/fortune-batch/queue/stats
   ```

4. **AI Service Not Working**
   - Check OpenAI API key in `.env`
   - Verify API key has credits
   - Check rate limits

### Debug Mode
```bash
# Enable debug logging
DEBUG=fortune:* npm run dev
```

## 📈 Performance Tips

1. **Use Batch API for Multiple Requests**
2. **Monitor Queue Statistics**
3. **Set Appropriate Batch Sizes**
4. **Use Redis for Caching**
5. **Implement Request Deduplication**

Your backend is now ready with intelligent batching! 🚀✨














