import { Router } from 'express';
import { enhancedAuthMiddleware } from '../middleware/security';
import { rateLimiter } from '../middleware/rateLimiter';
import iOSConfig from '../config/ios.config';

const router = Router();

// iOS-specific middleware
router.use(enhancedAuthMiddleware);

// Health check optimized for iOS
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    version: '2.0.0',
    platform: 'ios',
    features: {
      ai: true,
      batch: true,
      personalization: true,
      offline: true,
      push: true
    },
    limits: iOSConfig.rateLimits,
    timestamp: new Date().toISOString()
  });
});

// User profile optimized for iOS
router.get('/profile', async (req, res) => {
  try {
    const user = (req as any).user;
    
    // Return only essential data for mobile
    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        zodiacSign: user.zodiacSign,
        birthDate: user.birthDate,
        age: user.age,
        subscription: user.subscription.type,
        preferences: user.preferences,
        stats: {
          totalReadings: user.stats.totalReadings,
          readingStreak: user.stats.readingStreak,
          lastActive: user.stats.lastActive
        },
        // iOS-specific data
        ios: {
          hapticsEnabled: user.preferences.haptics || true,
          notificationsEnabled: user.preferences.notifications,
          darkMode: user.preferences.theme === 'dark'
        }
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile' });
  }
});

// Quick fortune reading for iOS
router.post('/fortune/quick', rateLimiter.fortune, async (req, res) => {
  try {
    const { type, question } = req.body;
    const user = (req as any).user;
    
    // Quick reading without AI for fast response
    let result;
    
    switch (type) {
      case 'tarot':
        const { getTarotReading } = await import('../services/tarot.service');
        result = getTarotReading('1-card');
        break;
      case 'horoscope':
        const { generateHoroscope } = await import('../services/horoscope.service');
        result = generateHoroscope(user.zodiacSign, 'daily');
        break;
      case 'magic8ball':
        const { getMagic8BallAnswer } = await import('../services/magic8ball.service');
        result = getMagic8BallAnswer(question);
        break;
      default:
        return res.status(400).json({ message: 'Invalid fortune type' });
    }
    
    res.json({
      success: true,
      type,
      result,
      quick: true,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ message: 'Error generating quick reading' });
  }
});

// Enhanced fortune reading with AI for iOS
router.post('/fortune/enhanced', rateLimiter.fortune, async (req, res) => {
  try {
    const { type, question, useAI = true } = req.body;
    const user = (req as any).user;
    const userId = user._id;
    
    // Import AI service
    const aiService = (await import('../services/ai.service')).default;
    
    let result;
    let aiEnhanced = false;
    
    if (useAI && user.preferences.aiEnabled) {
      try {
        switch (type) {
          case 'tarot':
            const { getTarotReading } = await import('../services/tarot.service');
            const basicResult = getTarotReading('3-card');
            const aiInterpretation = await aiService.generateTarotReading(
              question || 'General guidance',
              basicResult.cards,
              {
                name: user.name,
                zodiacSign: user.zodiacSign,
                birthDate: user.birthDate,
                age: user.age,
                totalReadings: user.stats.totalReadings,
                readingStreak: user.stats.readingStreak,
                preferences: user.preferences
              }
            );
            result = { ...basicResult, aiInterpretation };
            aiEnhanced = true;
            break;
            
          case 'horoscope':
            const { generateHoroscope } = await import('../services/horoscope.service');
            const basicHoroscope = generateHoroscope(user.zodiacSign, 'daily');
            const aiHoroscope = await aiService.generateHoroscope(
              user.zodiacSign,
              'daily',
              {
                name: user.name,
                birthDate: user.birthDate,
                age: user.age,
                zodiacSign: user.zodiacSign,
                totalReadings: user.stats.totalReadings,
                readingStreak: user.stats.readingStreak,
                preferences: user.preferences
              }
            );
            result = { ...basicHoroscope, ...aiHoroscope };
            aiEnhanced = true;
            break;
        }
      } catch (aiError) {
        console.error('AI enhancement failed:', aiError);
        // Fallback to basic reading
        result = await getBasicReading(type, user);
      }
    } else {
      result = await getBasicReading(type, user);
    }
    
    // Save reading to database
    const Reading = (await import('../models/Reading.model')).default;
    const reading = new Reading({
      userId,
      type,
      question,
      result,
      metadata: {
        useAI: aiEnhanced,
        platform: 'ios',
        timestamp: new Date()
      }
    });
    await reading.save();
    
    // Update user stats
    user.stats.totalReadings += 1;
    await user.save();
    
    res.json({
      success: true,
      type,
      result,
      aiEnhanced,
      savedId: reading._id,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Enhanced fortune reading error:', error);
    res.status(500).json({ message: 'Error generating enhanced reading' });
  }
});

// Helper function for basic readings
async function getBasicReading(type: string, user: any) {
  switch (type) {
    case 'tarot':
      const { getTarotReading } = await import('../services/tarot.service');
      return getTarotReading('3-card');
    case 'horoscope':
      const { generateHoroscope } = await import('../services/horoscope.service');
      return generateHoroscope(user.zodiacSign, 'daily');
    case 'magic8ball':
      const { getMagic8BallAnswer } = await import('../services/magic8ball.service');
      return getMagic8BallAnswer('What does my future hold?');
    default:
      throw new Error('Invalid fortune type');
  }
}

// Reading history optimized for iOS
router.get('/readings', async (req, res) => {
  try {
    const { page = 1, limit = 20, type } = req.query;
    const userId = (req as any).userId;
    
    const Reading = (await import('../models/Reading.model')).default;
    
    const query: any = { userId };
    if (type) {
      query.type = type;
    }
    
    const readings = await Reading.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit) * 1)
      .skip((Number(page) - 1) * Number(limit))
      .select('-__v');
    
    const total = await Reading.countDocuments(query);
    
    res.json({
      success: true,
      readings: readings.map(reading => ({
        id: reading._id,
        type: reading.type,
        question: reading.question,
        result: reading.result,
        isFavorite: reading.isFavorite,
        createdAt: reading.createdAt,
        // iOS-optimized response
        summary: reading.result.summary || reading.result.interpretation || 'Reading completed'
      })),
      pagination: {
        current: Number(page),
        pages: Math.ceil(total / Number(limit)),
        total
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching readings' });
  }
});

// iOS-specific settings
router.put('/settings', async (req, res) => {
  try {
    const { haptics, notifications, darkMode, language } = req.body;
    const user = (req as any).user;
    
    // Update user preferences
    if (haptics !== undefined) user.preferences.haptics = haptics;
    if (notifications !== undefined) user.preferences.notifications = notifications;
    if (darkMode !== undefined) user.preferences.theme = darkMode ? 'dark' : 'light';
    if (language !== undefined) user.preferences.language = language;
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Settings updated successfully',
      settings: {
        haptics: user.preferences.haptics,
        notifications: user.preferences.notifications,
        darkMode: user.preferences.theme === 'dark',
        language: user.preferences.language
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating settings' });
  }
});

export default router;














