import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.routes';
import fortuneRoutes from './routes/fortune.routes';
import userRoutes from './routes/user.routes';
import cycleManagementRoutes from './routes/cycleManagement.routes';
import { securityHeaders, corsOptions, requestLogger, errorHandler } from './middleware/security';
import { rateLimiter } from './middleware/rateLimiter';

// Import models to ensure they're registered
import './models/User.model';
import './models/Reading.model';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(securityHeaders);
app.use(corsOptions);
app.use(requestLogger);

// Rate limiting
app.use(rateLimiter.general);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Database connection
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fortune-telling')
  .then(() => console.log('✨ Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', rateLimiter.auth, authRoutes);
app.use('/api/fortune', fortuneRoutes);
app.use('/api/user', userRoutes);
app.use('/api/cycle-management', cycleManagementRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Fortune Telling API is running',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    features: ['ai-integration', 'batch-processing', 'queue-system']
  });
});

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🔮 Fortune App Server is running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🚀 Batch API: http://localhost:${PORT}/api/fortune-batch`);
});

export default app;

