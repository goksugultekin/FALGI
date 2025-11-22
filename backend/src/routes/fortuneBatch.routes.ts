import { Router } from 'express';
import {
  tarotReadingBatch,
  horoscopeReadingBatch,
  aiChatBatch,
  numerologyReadingBatch,
  getQueueStats,
} from '../controllers/fortuneBatch.controller';
import { enhancedAuthMiddleware } from '../middleware/security';
import { rateLimiter } from '../middleware/rateLimiter';

const router = Router();

// All routes require authentication
router.use(enhancedAuthMiddleware);

// Batch-enabled fortune routes
router.post('/tarot/batch', rateLimiter.fortune, tarotReadingBatch);
router.post('/horoscope/batch', rateLimiter.fortune, horoscopeReadingBatch);
router.post('/ai-chat/batch', rateLimiter.ai, aiChatBatch);
router.post('/numerology/batch', rateLimiter.fortune, numerologyReadingBatch);

// Queue statistics (admin/monitoring)
router.get('/queue/stats', getQueueStats);

export default router;














