import { Router } from 'express';
import {
  tarotReading,
  horoscopeReading,
  magic8BallReading,
  fortuneCookieReading,
  numerologyReading,
} from '../controllers/fortune.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Test endpoints (no auth required)
router.get('/tarot', (req, res) => {
  res.json({
    success: true,
    type: 'tarot',
    result: {
      cards: [
        {
          name: 'The Fool',
          position: 'Present',
          meaning: 'New beginnings and fresh starts',
          reversed: false,
          expertInterpretation: 'Expert interpretation: The Fool represents new beginnings and unlimited potential.'
        }
      ],
      interpretation: 'The cards reveal a time of new beginnings and fresh opportunities.',
      expertAdvice: 'Trust your instincts and embrace new opportunities.',
      source: 'Expert Tarot Database',
      enhanced: true
    }
  });
});

router.get('/horoscope', (req, res) => {
  res.json({
    success: true,
    type: 'horoscope',
    result: {
      zodiacSign: 'Aries',
      period: 'daily',
      career: 'Your leadership skills will be recognized today.',
      love: 'A new connection may bring excitement to your life.',
      health: 'Focus on physical activity and mental well-being.',
      finance: 'Opportunities for growth are on the horizon.',
      general: 'The stars align in your favor today.',
      luckyNumber: 7,
      luckyColor: 'Red',
      expertAdvice: 'Trust your instincts and follow your heart.',
      source: 'Expert Astrology Database',
      enhanced: true
    }
  });
});

// All routes require authentication
router.use(authMiddleware);

// Authenticated endpoints
router.post('/tarot', tarotReading);
router.post('/horoscope', horoscopeReading);
router.post('/magic8ball', magic8BallReading);
router.post('/fortunecookie', fortuneCookieReading);
router.post('/numerology', numerologyReading);

export default router;

