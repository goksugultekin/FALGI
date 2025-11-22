import { Router, Request, Response } from 'express';
import { multiUserMiddleware } from '../middleware/multiUserMiddleware';
import { rateLimiter } from './rateLimiter';
import { systemMonitor } from '../services/systemMonitor';
import { multiUserResourceManager } from '../services/multiUserResourceManager';

const router = Router();

// Apply multi-user middleware to all routes
router.use(multiUserMiddleware.multiUser);
router.use(multiUserMiddleware.systemHealth);
router.use(multiUserMiddleware.userSession);
router.use(multiUserMiddleware.loadBalancing);
router.use(multiUserMiddleware.prioritization);
router.use(multiUserMiddleware.circuitBreaker);
router.use(multiUserMiddleware.resourceMonitoring);
router.use(multiUserMiddleware.timeout(30000)); // 30 second timeout

// Tarot reading with multi-user support
router.post('/tarot', 
  rateLimiter.fortune,
  async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id || req.ip;
      const requestData = {
        spreadType: req.body.spreadType || '1-card',
        question: req.body.question,
        type: 'tarot'
      };

      await multiUserResourceManager.requestFortuneService(
        userId,
        'tarot',
        requestData,
        req,
        res
      );
    } catch (error) {
      console.error('Tarot route error:', error);
      res.status(500).json({
        success: false,
        error: 'Tarot reading failed',
        message: 'Please try again later'
      });
    }
  }
);

// AI Tarot reading with enhanced multi-user support
router.post('/ai-tarot',
  rateLimiter.advancedAi,
  async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id || req.ip;
      const requestData = {
        spreadType: req.body.spreadType || '1-card',
        question: req.body.question,
        userInfo: req.body.userInfo,
        type: 'ai_tarot'
      };

      await multiUserResourceManager.requestFortuneService(
        userId,
        'ai_tarot',
        requestData,
        req,
        res
      );
    } catch (error) {
      console.error('AI Tarot route error:', error);
      res.status(500).json({
        success: false,
        error: 'AI Tarot reading failed',
        message: 'Please try again later'
      });
    }
  }
);

// Horoscope with multi-user support
router.post('/horoscope',
  rateLimiter.fortune,
  async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id || req.ip;
      const requestData = {
        zodiacSign: req.body.zodiacSign,
        period: req.body.period || 'daily',
        type: 'horoscope'
      };

      await multiUserResourceManager.requestFortuneService(
        userId,
        'horoscope',
        requestData,
        req,
        res
      );
    } catch (error) {
      console.error('Horoscope route error:', error);
      res.status(500).json({
        success: false,
        error: 'Horoscope generation failed',
        message: 'Please try again later'
      });
    }
  }
);

// AI Horoscope with enhanced multi-user support
router.post('/ai-horoscope',
  rateLimiter.advancedAi,
  async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id || req.ip;
      const requestData = {
        zodiacSign: req.body.zodiacSign,
        period: req.body.period || 'daily',
        userInfo: req.body.userInfo,
        type: 'ai_horoscope'
      };

      await multiUserResourceManager.requestFortuneService(
        userId,
        'ai_horoscope',
        requestData,
        req,
        res
      );
    } catch (error) {
      console.error('AI Horoscope route error:', error);
      res.status(500).json({
        success: false,
        error: 'AI Horoscope generation failed',
        message: 'Please try again later'
      });
    }
  }
);

// Magic 8 Ball with multi-user support
router.post('/magic8ball',
  rateLimiter.fortune,
  async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id || req.ip;
      const requestData = {
        question: req.body.question,
        type: 'magic8ball'
      };

      await multiUserResourceManager.requestFortuneService(
        userId,
        'magic8ball',
        requestData,
        req,
        res
      );
    } catch (error) {
      console.error('Magic 8 Ball route error:', error);
      res.status(500).json({
        success: false,
        error: 'Magic 8 Ball failed',
        message: 'Please try again later'
      });
    }
  }
);

// Fortune Cookie with multi-user support
router.post('/fortunecookie',
  rateLimiter.fortune,
  async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id || req.ip;
      const requestData = {
        type: 'fortunecookie'
      };

      await multiUserResourceManager.requestFortuneService(
        userId,
        'fortunecookie',
        requestData,
        req,
        res
      );
    } catch (error) {
      console.error('Fortune Cookie route error:', error);
      res.status(500).json({
        success: false,
        error: 'Fortune Cookie failed',
        message: 'Please try again later'
      });
    }
  }
);

// Numerology with multi-user support
router.post('/numerology',
  rateLimiter.fortune,
  async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id || req.ip;
      const requestData = {
        birthDate: req.body.birthDate,
        type: 'numerology'
      };

      await multiUserResourceManager.requestFortuneService(
        userId,
        'numerology',
        requestData,
        req,
        res
      );
    } catch (error) {
      console.error('Numerology route error:', error);
      res.status(500).json({
        success: false,
        error: 'Numerology calculation failed',
        message: 'Please try again later'
      });
    }
  }
);

// AI Numerology with enhanced multi-user support
router.post('/ai-numerology',
  rateLimiter.advancedAi,
  async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id || req.ip;
      const requestData = {
        birthDate: req.body.birthDate,
        lifePathNumber: req.body.lifePathNumber,
        userInfo: req.body.userInfo,
        type: 'ai_numerology'
      };

      await multiUserResourceManager.requestFortuneService(
        userId,
        'ai_numerology',
        requestData,
        req,
        res
      );
    } catch (error) {
      console.error('AI Numerology route error:', error);
      res.status(500).json({
        success: false,
        error: 'AI Numerology calculation failed',
        message: 'Please try again later'
      });
    }
  }
);

// AI Chat with enhanced multi-user support
router.post('/ai-chat',
  rateLimiter.advancedAi,
  async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id || req.ip;
      const requestData = {
        message: req.body.message,
        conversationHistory: req.body.conversationHistory || [],
        preferences: req.body.preferences,
        type: 'ai_chat'
      };

      await multiUserResourceManager.requestFortuneService(
        userId,
        'ai_chat',
        requestData,
        req,
        res
      );
    } catch (error) {
      console.error('AI Chat route error:', error);
      res.status(500).json({
        success: false,
        error: 'AI Chat failed',
        message: 'Please try again later'
      });
    }
  }
);

// Batch processing with enhanced multi-user support
router.post('/batch-processing',
  rateLimiter.advancedAi,
  async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.id || req.ip;
      const requestData = {
        batchPrompt: req.body.batchPrompt,
        type: req.body.type,
        requests: req.body.requests,
        type: 'batch_processing'
      };

      await multiUserResourceManager.requestFortuneService(
        userId,
        'batch_processing',
        requestData,
        req,
        res
      );
    } catch (error) {
      console.error('Batch processing route error:', error);
      res.status(500).json({
        success: false,
        error: 'Batch processing failed',
        message: 'Please try again later'
      });
    }
  }
);

// System status endpoint
router.get('/system/status', (req: Request, res: Response) => {
  try {
    const systemStatus = systemMonitor.getSystemStatus();
    const systemStats = multiUserResourceManager.getSystemStats();
    
    res.json({
      success: true,
      data: {
        status: systemStatus.status,
        metrics: systemStatus.metrics,
        alerts: systemStatus.activeAlerts,
        uptime: systemStatus.uptime,
        systemStats,
        recommendations: systemMonitor.getSystemRecommendations()
      }
    });
  } catch (error) {
    console.error('System status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get system status',
      message: 'Please try again later'
    });
  }
});

// User status endpoint
router.get('/user/status', (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id || req.ip;
    const userStats = multiUserResourceManager.getUserStats(userId);
    
    if (!userStats) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
        message: 'User session not found'
      });
    }
    
    res.json({
      success: true,
      data: userStats
    });
  } catch (error) {
    console.error('User status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get user status',
      message: 'Please try again later'
    });
  }
});

// Metrics endpoint for monitoring
router.get('/system/metrics', (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const metrics = systemMonitor.getMetricsHistory(limit);
    const alerts = systemMonitor.getAlertsHistory(limit);
    
    res.json({
      success: true,
      data: {
        metrics,
        alerts,
        export: systemMonitor.exportMetrics()
      }
    });
  } catch (error) {
    console.error('Metrics error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get metrics',
      message: 'Please try again later'
    });
  }
});

// Health check endpoint
router.get('/health', (req: Request, res: Response) => {
  try {
    const systemStatus = systemMonitor.getSystemStatus();
    const systemStats = multiUserResourceManager.getSystemStats();
    
    const health = {
      status: systemStatus.status,
      timestamp: new Date(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      system: {
        users: systemStats.totalUsers,
        activeRequests: systemStats.totalActiveRequests,
        queueLength: systemStats.queueLength,
        overloaded: systemStats.isOverloaded
      }
    };
    
    const statusCode = systemStatus.status === 'critical' ? 503 : 200;
    res.status(statusCode).json(health);
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({
      status: 'error',
      timestamp: new Date(),
      error: 'Health check failed'
    });
  }
});

export default router;













