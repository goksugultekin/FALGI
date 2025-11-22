import { Request, Response, NextFunction } from 'express';
import { multiUserResourceManager } from '../services/multiUserResourceManager';

// Multi-user resource management middleware
export const multiUserMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id || req.ip;
    const fortuneType = req.body?.type || req.query?.type || req.params?.type || 'general';
    
    // Add user context to request
    (req as any).multiUserContext = {
      userId,
      fortuneType,
      timestamp: new Date(),
      userAgent: req.get('User-Agent'),
      ip: req.ip
    };

    // Check if user is registered, if not register them
    const userSession = multiUserResourceManager.getUserStats(userId);
    if (!userSession) {
      const subscription = (req as any).user?.subscription || 'free';
      multiUserResourceManager.registerUser(userId, subscription);
    }

    next();
  } catch (error) {
    console.error('Multi-user middleware error:', error);
    next(error);
  }
};

// Fortune service request handler
export const handleFortuneRequest = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id || req.ip;
    const fortuneType = req.body?.type || req.query?.type || req.params?.type || 'general';
    const requestData = req.body;

    // Use multi-user resource manager
    await multiUserResourceManager.requestFortuneService(
      userId,
      fortuneType,
      requestData,
      req,
      res
    );
  } catch (error) {
    console.error('Fortune request handler error:', error);
    res.status(500).json({
      success: false,
      error: 'Request processing failed',
      message: 'Please try again later'
    });
  }
};

// System health check middleware
export const systemHealthCheck = (req: Request, res: Response, next: NextFunction) => {
  const stats = multiUserResourceManager.getSystemStats();
  
  // Add system stats to response headers
  res.set({
    'X-System-Users': stats.totalUsers.toString(),
    'X-System-Active-Requests': stats.totalActiveRequests.toString(),
    'X-System-Queue-Length': stats.queueLength.toString(),
    'X-System-Overloaded': stats.isOverloaded.toString()
  });

  // If system is overloaded, add retry-after header
  if (stats.isOverloaded) {
    res.set('Retry-After', '300'); // 5 minutes
  }

  next();
};

// User session management middleware
export const userSessionMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id || req.ip;
  const userStats = multiUserResourceManager.getUserStats(userId);
  
  if (userStats) {
    // Add user stats to response headers
    res.set({
      'X-User-Active-Requests': userStats.activeRequests.toString(),
      'X-User-Total-Requests': userStats.totalRequests.toString(),
      'X-User-Subscription': userStats.subscription,
      'X-User-Priority': userStats.priority.toString()
    });
  }

  next();
};

// Load balancing middleware
export const loadBalancingMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const stats = multiUserResourceManager.getSystemStats();
  
  // If system is overloaded, implement load balancing
  if (stats.isOverloaded) {
    const loadFactor = stats.totalActiveRequests / 100; // Assuming 100 is max capacity
    
    if (loadFactor > 0.9) {
      // High load - reject some requests
      if (Math.random() > 0.3) { // 70% chance of rejection
        return res.status(503).json({
          success: false,
          error: 'System overloaded',
          message: 'Please try again in a few minutes',
          retryAfter: 300
        });
      }
    } else if (loadFactor > 0.7) {
      // Medium load - slow down requests
      const delay = Math.random() * 2000; // 0-2 second delay
      setTimeout(() => next(), delay);
      return;
    }
  }
  
  next();
};

// Request prioritization middleware
export const requestPrioritizationMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const userId = (req as any).user?.id || req.ip;
  const subscription = (req as any).user?.subscription || 'free';
  const fortuneType = req.body?.type || req.query?.type || req.params?.type || 'general';
  
  // Calculate request priority
  let priority = 1; // Base priority
  
  // Subscription-based priority
  const subscriptionPriority = {
    'free': 1,
    'premium': 2,
    'pro': 3
  };
  priority *= subscriptionPriority[subscription as keyof typeof subscriptionPriority] || 1;
  
  // Request type priority
  const typePriority = {
    'ai_chat': 1,
    'ai_tarot': 2,
    'ai_horoscope': 2,
    'ai_numerology': 2,
    'tarot': 1,
    'horoscope': 1,
    'magic8ball': 0.5,
    'fortunecookie': 0.5,
    'numerology': 1,
    'batch_processing': 3
  };
  priority *= typePriority[fortuneType as keyof typeof typePriority] || 1;
  
  // Add priority to request context
  (req as any).requestPriority = priority;
  
  next();
};

// Circuit breaker middleware
export const circuitBreakerMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const stats = multiUserResourceManager.getSystemStats();
  
  // Check circuit breaker status
  if (stats.circuitBreakerCount > 5) {
    return res.status(503).json({
      success: false,
      error: 'Circuit breaker activated',
      message: 'System is temporarily unavailable due to high error rate',
      retryAfter: 600 // 10 minutes
    });
  }
  
  next();
};

// Request timeout middleware
export const requestTimeoutMiddleware = (timeoutMs: number = 30000) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const timeout = setTimeout(() => {
      if (!res.headersSent) {
        res.status(408).json({
          success: false,
          error: 'Request timeout',
          message: 'Request took too long to process',
          timeout: timeoutMs
        });
      }
    }, timeoutMs);
    
    // Clear timeout when response is sent
    const originalSend = res.send;
    res.send = function(data) {
      clearTimeout(timeout);
      return originalSend.call(this, data);
    };
    
    next();
  };
};

// Resource usage monitoring middleware
export const resourceMonitoringMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  const userId = (req as any).user?.id || req.ip;
  const fortuneType = req.body?.type || req.query?.type || req.params?.type || 'general';
  
  // Monitor request processing time
  const originalSend = res.send;
  res.send = function(data) {
    const processingTime = Date.now() - startTime;
    
    // Log slow requests
    if (processingTime > 5000) { // 5 seconds
      console.warn(`Slow request detected: ${fortuneType} for user ${userId} took ${processingTime}ms`);
    }
    
    // Add processing time to response headers
    res.set('X-Processing-Time', processingTime.toString());
    
    return originalSend.call(this, data);
  };
  
  next();
};

export const multiUserMiddleware = {
  multiUser: multiUserMiddleware,
  fortuneRequest: handleFortuneRequest,
  systemHealth: systemHealthCheck,
  userSession: userSessionMiddleware,
  loadBalancing: loadBalancingMiddleware,
  prioritization: requestPrioritizationMiddleware,
  circuitBreaker: circuitBreakerMiddleware,
  timeout: requestTimeoutMiddleware,
  resourceMonitoring: resourceMonitoringMiddleware
};













