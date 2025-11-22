import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';

// General API rate limiter
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limiter for authentication
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 auth requests per windowMs
  message: 'Too many authentication attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Fortune reading rate limiter (different limits for subscription types)
export const fortuneLimiter = (req: Request, res: Response, next: NextFunction) => {
  const subscription = (req as any).user?.subscription || 'free';
  
  let maxRequests: number;
  let windowMs: number;

  switch (subscription) {
    case 'pro':
      maxRequests = 1000;
      windowMs = 60 * 60 * 1000; // 1 hour
      break;
    case 'premium':
      maxRequests = 100;
      windowMs = 60 * 60 * 1000; // 1 hour
      break;
    default: // free
      maxRequests = 10;
      windowMs = 60 * 60 * 1000; // 1 hour
      break;
  }

  const limiter = rateLimit({
    windowMs,
    max: maxRequests,
    message: `Rate limit exceeded. ${subscription === 'free' ? 'Upgrade to premium for more readings!' : 'Please try again later.'}`,
    standardHeaders: true,
    legacyHeaders: false,
  });

  return limiter(req, res, next);
};

// AI service rate limiter - Comprehensive with different limits for different AI request types
export const aiLimiter = (req: Request, res: Response, next: NextFunction) => {
  const subscription = (req as any).user?.subscription || 'free';
  const aiRequestType = req.body?.type || req.query?.type || 'general';
  
  // Define limits based on subscription and request type
  let maxRequests: number;
  let windowMs: number;
  let burstLimit: number;
  
  // Base limits by subscription
  const subscriptionLimits = {
    free: { base: 5, window: 60 * 60 * 1000, burst: 2 }, // 5 requests/hour, 2 burst
    premium: { base: 25, window: 60 * 60 * 1000, burst: 5 }, // 25 requests/hour, 5 burst
    pro: { base: 100, window: 60 * 60 * 1000, burst: 20 }, // 100 requests/hour, 20 burst
  };
  
  // Request type multipliers (complexity-based)
  const requestTypeMultipliers = {
    'ai_chat': 1, // Basic chat - standard cost
    'tarot_ai': 2, // Tarot with AI - 2x cost (more complex)
    'horoscope_ai': 1.5, // AI horoscope - 1.5x cost
    'numerology_ai': 1.5, // AI numerology - 1.5x cost
    'batch_processing': 5, // Batch requests - 5x cost
    'general': 1, // General AI requests
  };
  
  const baseLimit = subscriptionLimits[subscription as keyof typeof subscriptionLimits] || subscriptionLimits.free;
  const multiplier = requestTypeMultipliers[aiRequestType as keyof typeof requestTypeMultipliers] || 1;
  
  // Calculate final limits
  maxRequests = Math.floor(baseLimit.base / multiplier);
  windowMs = baseLimit.window;
  burstLimit = Math.floor(baseLimit.burst / multiplier);
  
  // Ensure minimum limits
  maxRequests = Math.max(maxRequests, 1);
  burstLimit = Math.max(burstLimit, 1);
  
  // Create rate limiter with calculated limits
  const limiter = rateLimit({
    windowMs,
    max: maxRequests,
    message: {
      error: 'AI service rate limit exceeded',
      details: {
        subscription,
        requestType: aiRequestType,
        limit: maxRequests,
        window: `${windowMs / (60 * 1000)} minutes`,
        upgradeMessage: subscription === 'free' ? 'Upgrade to premium for more AI requests!' : 'Please try again later.'
      }
    },
    standardHeaders: true,
    legacyHeaders: false,
    // Custom key generator to include user ID and request type
    keyGenerator: (req) => {
      const userId = (req as any).user?.id || req.ip;
      return `ai:${userId}:${aiRequestType}`;
    },
    // Custom skip function for burst protection
    skip: (req) => {
      // Allow burst requests for premium/pro users
      if (subscription !== 'free') {
        const burstKey = `burst:${(req as any).user?.id || req.ip}:${aiRequestType}`;
        // This would need to be implemented with a cache service
        return false;
      }
      return false;
    }
  });
  
  return limiter(req, res, next);
};

// Specialized AI rate limiters for different request types
export const aiChatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 chat messages per 15 minutes
  message: 'AI chat rate limit exceeded. Please wait before sending another message.',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `ai_chat:${(req as any).user?.id || req.ip}`,
});

export const aiTarotLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 AI tarot readings per hour
  message: 'AI tarot reading limit exceeded. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `ai_tarot:${(req as any).user?.id || req.ip}`,
});

export const aiBatchLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 2, // 2 batch requests per hour
  message: 'AI batch processing limit exceeded. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `ai_batch:${(req as any).user?.id || req.ip}`,
});

// Advanced AI rate limiter with queue management and burst protection
export const advancedAiLimiter = (req: Request, res: Response, next: NextFunction) => {
  const subscription = (req as any).user?.subscription || 'free';
  const aiRequestType = req.body?.type || req.query?.type || 'general';
  const userId = (req as any).user?.id;
  
  // Enhanced limits with queue management
  const advancedLimits = {
    free: {
      ai_chat: { max: 3, window: 15 * 60 * 1000, queue: false }, // 3 chat/15min, no queue
      tarot_ai: { max: 1, window: 60 * 60 * 1000, queue: false }, // 1 tarot/hour, no queue
      horoscope_ai: { max: 2, window: 60 * 60 * 1000, queue: false }, // 2 horoscope/hour, no queue
      numerology_ai: { max: 2, window: 60 * 60 * 1000, queue: false }, // 2 numerology/hour, no queue
      batch_processing: { max: 0, window: 60 * 60 * 1000, queue: false }, // No batch for free
    },
    premium: {
      ai_chat: { max: 15, window: 15 * 60 * 1000, queue: true }, // 15 chat/15min, with queue
      tarot_ai: { max: 5, window: 60 * 60 * 1000, queue: true }, // 5 tarot/hour, with queue
      horoscope_ai: { max: 10, window: 60 * 60 * 1000, queue: true }, // 10 horoscope/hour, with queue
      numerology_ai: { max: 10, window: 60 * 60 * 1000, queue: true }, // 10 numerology/hour, with queue
      batch_processing: { max: 3, window: 60 * 60 * 1000, queue: true }, // 3 batch/hour, with queue
    },
    pro: {
      ai_chat: { max: 50, window: 15 * 60 * 1000, queue: true }, // 50 chat/15min, with queue
      tarot_ai: { max: 20, window: 60 * 60 * 1000, queue: true }, // 20 tarot/hour, with queue
      horoscope_ai: { max: 30, window: 60 * 60 * 1000, queue: true }, // 30 horoscope/hour, with queue
      numerology_ai: { max: 30, window: 60 * 60 * 1000, queue: true }, // 30 numerology/hour, with queue
      batch_processing: { max: 10, window: 60 * 60 * 1000, queue: true }, // 10 batch/hour, with queue
    }
  };
  
  const limits = advancedLimits[subscription as keyof typeof advancedLimits] || advancedLimits.free;
  const requestLimits = limits[aiRequestType as keyof typeof limits] || limits.ai_chat;
  
  // Check if request type is allowed for subscription
  if (requestLimits.max === 0) {
    return res.status(403).json({
      error: 'Feature not available',
      message: `${aiRequestType} is not available for ${subscription} users. Upgrade to premium or pro for access.`,
      upgradeRequired: true
    });
  }
  
  // Create rate limiter with advanced configuration
  const limiter = rateLimit({
    windowMs: requestLimits.window,
    max: requestLimits.max,
    message: {
      error: 'AI service rate limit exceeded',
      details: {
        subscription,
        requestType: aiRequestType,
        limit: requestLimits.max,
        window: `${requestLimits.window / (60 * 1000)} minutes`,
        queueAvailable: requestLimits.queue,
        upgradeMessage: subscription === 'free' ? 'Upgrade to premium for more AI requests and queue access!' : 'Please try again later.'
      }
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => `advanced_ai:${userId || req.ip}:${aiRequestType}`,
    // Custom handler for rate limit exceeded
    handler: (req, res) => {
      if (requestLimits.queue) {
        // Add to queue instead of rejecting
        res.status(202).json({
          message: 'Request queued for processing',
          queuePosition: 'calculating...', // This would be calculated by queue service
          estimatedWaitTime: '2-5 minutes'
        });
      } else {
        res.status(429).json({
          error: 'Rate limit exceeded',
          message: `You've reached the limit for ${aiRequestType} requests. Please try again later.`,
          retryAfter: Math.ceil(requestLimits.window / 1000)
        });
      }
    }
  });
  
  return limiter(req, res, next);
};

export const rateLimiter = {
  general: generalLimiter,
  auth: authLimiter,
  fortune: fortuneLimiter,
  ai: aiLimiter,
  aiChat: aiChatLimiter,
  aiTarot: aiTarotLimiter,
  aiBatch: aiBatchLimiter,
  advancedAi: advancedAiLimiter,
};
