import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import compression from 'compression';
import helmet from 'helmet';
import morgan from 'morgan';

// Routes
import authRoutes from './routes/auth.routes';
import iosRoutes from './routes/ios.routes';
import userRoutes from './routes/user.routes';

// Middleware
import { securityHeaders, corsOptions, requestLogger, errorHandler } from './middleware/security';
import { rateLimiter } from './middleware/rateLimiter';
import iOSConfig from './config/ios.config';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.anthropic.com"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// CORS for iOS
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'https://fortuneapp.com',
    'fortuneapp://', // iOS deep linking
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// Compression for mobile
app.use(compression());

// Request logging
app.use(morgan('combined'));

// Rate limiting
app.use(rateLimiter.general);

// Body parsing with limits
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Database connection
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fortune-telling')
  .then(() => console.log('✨ Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', rateLimiter.auth, authRoutes);
app.use('/api/ios', iosRoutes);
app.use('/api/user', userRoutes);

// Health check for iOS
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Fortune App API - iOS Ready',
    version: '2.0.0',
    platform: 'ios',
    timestamp: new Date().toISOString(),
    features: {
      ai: true,
      personalization: true,
      batch: true,
      offline: true,
      push: true
    },
    limits: iOSConfig.rateLimits
  });
});

// iOS deep linking support
app.get('/api/deep-link/:type/:id', (req, res) => {
  const { type, id } = req.params;
  
  // Handle deep links for iOS
  res.json({
    success: true,
    deepLink: {
      type,
      id,
      url: `fortuneapp://${type}/${id}`,
      webUrl: `https://fortuneapp.com/${type}/${id}`
    }
  });
});

// Error handling
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    availableEndpoints: [
      'GET /api/health',
      'POST /api/auth/register',
      'POST /api/auth/login',
      'GET /api/ios/profile',
      'POST /api/ios/fortune/quick',
      'POST /api/ios/fortune/enhanced',
      'GET /api/ios/readings',
      'PUT /api/ios/settings'
    ]
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🍎 Fortune App iOS Server running on port ${PORT}`);
  console.log(`📱 iOS API: http://localhost:${PORT}/api/ios`);
  console.log(`🔗 Deep Links: http://localhost:${PORT}/api/deep-link`);
  console.log(`📊 Health: http://localhost:${PORT}/api/health`);
});

export default app;










