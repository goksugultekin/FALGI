import { EventEmitter } from 'events';
import { Request, Response } from 'express';

interface UserSession {
  userId: string;
  subscription: 'free' | 'premium' | 'pro';
  activeRequests: Map<string, ActiveRequest>;
  totalRequests: number;
  lastActivity: Date;
  priority: number; // Higher number = higher priority
}

interface ActiveRequest {
  id: string;
  type: FortuneType;
  startTime: Date;
  estimatedDuration: number;
  resourceCost: number;
  status: 'queued' | 'processing' | 'completed' | 'failed';
}

type FortuneType = 'tarot' | 'horoscope' | 'magic8ball' | 'fortunecookie' | 'numerology' | 'coffeefortune' | 'ai_chat' | 'ai_tarot' | 'ai_horoscope' | 'ai_numerology' | 'batch_processing';

interface ResourceLimits {
  maxConcurrentUsers: number;
  maxRequestsPerUser: number;
  maxGlobalRequests: number;
  resourceCosts: Record<FortuneType, number>;
  subscriptionMultipliers: Record<string, number>;
}

interface LoadBalancerConfig {
  maxConcurrentRequests: number;
  requestTimeout: number;
  retryAttempts: number;
  circuitBreakerThreshold: number;
}

class MultiUserResourceManager extends EventEmitter {
  private activeUsers: Map<string, UserSession> = new Map();
  private globalRequestQueue: QueuedRequest[] = [];
  private resourceLimits: ResourceLimits;
  private loadBalancerConfig: LoadBalancerConfig;
  private isOverloaded = false;
  private circuitBreakerCount = 0;
  private lastHealthCheck = new Date();

  constructor() {
    super();
    this.resourceLimits = {
      maxConcurrentUsers: 1000,
      maxRequestsPerUser: 50,
      maxGlobalRequests: 500,
      resourceCosts: {
        'tarot': 1,
        'horoscope': 1,
        'magic8ball': 0.5,
        'fortunecookie': 0.3,
        'numerology': 1,
        'coffeefortune': 1.2,
        'ai_chat': 2,
        'ai_tarot': 3,
        'ai_horoscope': 2.5,
        'ai_numerology': 2.5,
        'batch_processing': 5
      },
      subscriptionMultipliers: {
        'free': 1,
        'premium': 2,
        'pro': 3
      }
    };
    
    this.loadBalancerConfig = {
      maxConcurrentRequests: 100,
      requestTimeout: 30000, // 30 seconds
      retryAttempts: 3,
      circuitBreakerThreshold: 10
    };

    this.startHealthMonitoring();
  }

  // Register user session
  registerUser(userId: string, subscription: 'free' | 'premium' | 'pro'): UserSession {
    const session: UserSession = {
      userId,
      subscription,
      activeRequests: new Map(),
      totalRequests: 0,
      lastActivity: new Date(),
      priority: this.getSubscriptionPriority(subscription)
    };
    
    this.activeUsers.set(userId, session);
    this.emit('userRegistered', { userId, subscription });
    
    return session;
  }

  // Request fortune service with resource management
  async requestFortuneService(
    userId: string,
    fortuneType: FortuneType,
    requestData: any,
    req: Request,
    res: Response
  ): Promise<any> {
    // Check system health
    if (this.isOverloaded) {
      return this.handleOverloadResponse(res);
    }

    // Get or create user session
    let userSession = this.activeUsers.get(userId);
    if (!userSession) {
      const subscription = (req as any).user?.subscription || 'free';
      userSession = this.registerUser(userId, subscription);
    }

    // Check user limits
    if (!this.canUserMakeRequest(userSession, fortuneType)) {
      return this.handleUserLimitResponse(userSession, res);
    }

    // Check global system capacity
    if (!this.canSystemHandleRequest(fortuneType)) {
      return this.handleSystemCapacityResponse(res);
    }

    // Create request
    const requestId = this.generateRequestId();
    const resourceCost = this.calculateResourceCost(fortuneType, userSession.subscription);
    
    const activeRequest: ActiveRequest = {
      id: requestId,
      type: fortuneType,
      startTime: new Date(),
      estimatedDuration: this.getEstimatedDuration(fortuneType),
      resourceCost,
      status: 'queued'
    };

    // Add to user session
    userSession.activeRequests.set(requestId, activeRequest);
    userSession.totalRequests++;
    userSession.lastActivity = new Date();

    // Process request based on system load
    if (this.shouldProcessImmediately(userSession, fortuneType)) {
      return this.processRequestImmediately(activeRequest, userSession, requestData, res);
    } else {
      return this.queueRequest(activeRequest, userSession, requestData, res);
    }
  }

  // Check if user can make request
  private canUserMakeRequest(userSession: UserSession, fortuneType: FortuneType): boolean {
    const maxRequests = this.resourceLimits.maxRequestsPerUser;
    const subscriptionMultiplier = this.resourceLimits.subscriptionMultipliers[userSession.subscription];
    const adjustedLimit = maxRequests * subscriptionMultiplier;

    // Check total requests
    if (userSession.totalRequests >= adjustedLimit) {
      return false;
    }

    // Check active requests
    const activeCount = userSession.activeRequests.size;
    const maxActive = this.getMaxActiveRequests(userSession.subscription);
    
    if (activeCount >= maxActive) {
      return false;
    }

    // Check resource cost
    const totalResourceCost = Array.from(userSession.activeRequests.values())
      .reduce((sum, req) => sum + req.resourceCost, 0);
    
    const newResourceCost = this.resourceLimits.resourceCosts[fortuneType];
    const maxResourceCost = this.getMaxResourceCost(userSession.subscription);
    
    if (totalResourceCost + newResourceCost > maxResourceCost) {
      return false;
    }

    return true;
  }

  // Check if system can handle request
  private canSystemHandleRequest(fortuneType: FortuneType): boolean {
    const totalActiveUsers = this.activeUsers.size;
    if (totalActiveUsers >= this.resourceLimits.maxConcurrentUsers) {
      return false;
    }

    const totalGlobalRequests = Array.from(this.activeUsers.values())
      .reduce((sum, user) => sum + user.activeRequests.size, 0);
    
    if (totalGlobalRequests >= this.resourceLimits.maxGlobalRequests) {
      return false;
    }

    return true;
  }

  // Process request immediately
  private async processRequestImmediately(
    activeRequest: ActiveRequest,
    userSession: UserSession,
    requestData: any,
    res: Response
  ): Promise<any> {
    activeRequest.status = 'processing';
    
    try {
      const result = await this.executeFortuneService(activeRequest.type, requestData);
      activeRequest.status = 'completed';
      
      // Clean up
      userSession.activeRequests.delete(activeRequest.id);
      
      this.emit('requestCompleted', { userId: userSession.userId, requestId: activeRequest.id });
      
      return res.json({
        success: true,
        data: result,
        processingTime: Date.now() - activeRequest.startTime.getTime()
      });
    } catch (error) {
      activeRequest.status = 'failed';
      userSession.activeRequests.delete(activeRequest.id);
      
      this.emit('requestFailed', { userId: userSession.userId, requestId: activeRequest.id, error });
      
      return res.status(500).json({
        success: false,
        error: 'Request processing failed',
        message: 'Please try again later'
      });
    }
  }

  // Queue request for later processing
  private async queueRequest(
    activeRequest: ActiveRequest,
    userSession: UserSession,
    requestData: any,
    res: Response
  ): Promise<any> {
    const queuedRequest: QueuedRequest = {
      id: activeRequest.id,
      userId: userSession.userId,
      fortuneType: activeRequest.type,
      data: requestData,
      timestamp: new Date(),
      priority: userSession.priority,
      resolve: (result: any) => {
        activeRequest.status = 'completed';
        userSession.activeRequests.delete(activeRequest.id);
        res.json({
          success: true,
          data: result,
          processingTime: Date.now() - activeRequest.startTime.getTime(),
          queued: true
        });
      },
      reject: (error: any) => {
        activeRequest.status = 'failed';
        userSession.activeRequests.delete(activeRequest.id);
        res.status(500).json({
          success: false,
          error: 'Request failed',
          message: error.message
        });
      }
    };

    this.globalRequestQueue.push(queuedRequest);
    this.sortQueueByPriority();
    
    // Start processing queue if not already running
    this.processQueue();
    
    return res.status(202).json({
      success: true,
      message: 'Request queued for processing',
      queuePosition: this.getQueuePosition(activeRequest.id),
      estimatedWaitTime: this.getEstimatedWaitTime()
    });
  }

  // Execute fortune service
  private async executeFortuneService(fortuneType: FortuneType, data: any): Promise<any> {
    // Import and execute appropriate service
    switch (fortuneType) {
      case 'tarot':
        const { getTarotReading } = await import('./tarot.service');
        return getTarotReading(data.spreadType);
      
      case 'horoscope':
        const { generateHoroscope } = await import('./horoscope.service');
        return generateHoroscope(data.zodiacSign, data.period);
      
      case 'magic8ball':
        const { getMagic8BallAnswer } = await import('./magic8ball.service');
        return getMagic8BallAnswer(data.question);
      
      case 'fortunecookie':
        const { getFortuneCookie } = await import('./fortunecookie.service');
        return getFortuneCookie();
      
      case 'numerology':
        const { calculateLifePathNumber } = await import('./numerology.service');
        return calculateLifePathNumber(new Date(data.birthDate));
      
      case 'ai_chat':
      case 'ai_tarot':
      case 'ai_horoscope':
      case 'ai_numerology':
        const { aiService } = await import('./ai.service');
        return await this.executeAIService(fortuneType, data);
      
      case 'batch_processing':
        const { processBatchRequest } = await import('./ai.service');
        return await processBatchRequest(data.batchPrompt, data.type);
      
      default:
        throw new Error(`Unknown fortune type: ${fortuneType}`);
    }
  }

  // Execute AI service with proper error handling
  private async executeAIService(fortuneType: FortuneType, data: any): Promise<any> {
    const { aiService } = await import('./ai.service');
    
    try {
      switch (fortuneType) {
        case 'ai_chat':
          return await aiService.generateChatResponse(data.message, data.conversationHistory, data.preferences);
        case 'ai_tarot':
          return await aiService.generateTarotReading(data.question, data.cards, data.userInfo);
        case 'ai_horoscope':
          return await aiService.generateHoroscope(data.zodiacSign, data.period, data.userInfo);
        case 'ai_numerology':
          return await aiService.generateNumerologyReading(data.lifePathNumber, data.birthDate, data.preferences);
        default:
          throw new Error(`Unknown AI service type: ${fortuneType}`);
      }
    } catch (error) {
      console.error(`AI service error for ${fortuneType}:`, error);
      throw error;
    }
  }

  // Process queue with priority
  private async processQueue(): Promise<void> {
    if (this.globalRequestQueue.length === 0) return;

    const request = this.globalRequestQueue.shift();
    if (!request) return;

    try {
      const result = await this.executeFortuneService(request.fortuneType, request.data);
      request.resolve(result);
    } catch (error) {
      request.reject(error);
    }

    // Continue processing if queue has more items
    if (this.globalRequestQueue.length > 0) {
      setImmediate(() => this.processQueue());
    }
  }

  // Health monitoring
  private startHealthMonitoring(): void {
    setInterval(() => {
      this.checkSystemHealth();
    }, 5000); // Check every 5 seconds
  }

  private checkSystemHealth(): void {
    const now = new Date();
    const totalActiveRequests = Array.from(this.activeUsers.values())
      .reduce((sum, user) => sum + user.activeRequests.size, 0);

    // Check for overload
    if (totalActiveRequests > this.loadBalancerConfig.maxConcurrentRequests) {
      this.isOverloaded = true;
      this.circuitBreakerCount++;
      this.emit('systemOverloaded', { totalActiveRequests, maxConcurrent: this.loadBalancerConfig.maxConcurrentRequests });
    } else {
      this.isOverloaded = false;
      this.circuitBreakerCount = 0;
    }

    // Circuit breaker
    if (this.circuitBreakerCount >= this.loadBalancerConfig.circuitBreakerThreshold) {
      this.emit('circuitBreakerTriggered', { count: this.circuitBreakerCount });
      // Implement circuit breaker logic here
    }

    this.lastHealthCheck = now;
  }

  // Utility methods
  private getSubscriptionPriority(subscription: string): number {
    const priorities = { 'free': 1, 'premium': 2, 'pro': 3 };
    return priorities[subscription as keyof typeof priorities] || 1;
  }

  private calculateResourceCost(fortuneType: FortuneType, subscription: string): number {
    const baseCost = this.resourceLimits.resourceCosts[fortuneType];
    const multiplier = this.resourceLimits.subscriptionMultipliers[subscription];
    return baseCost * multiplier;
  }

  private getEstimatedDuration(fortuneType: FortuneType): number {
    const durations = {
      'tarot': 2000,
      'horoscope': 1500,
      'magic8ball': 500,
      'fortunecookie': 300,
      'numerology': 1000,
      'coffeefortune': 2500,
      'ai_chat': 3000,
      'ai_tarot': 5000,
      'ai_horoscope': 4000,
      'ai_numerology': 4000,
      'batch_processing': 10000
    };
    return durations[fortuneType] || 2000;
  }

  private shouldProcessImmediately(userSession: UserSession, fortuneType: FortuneType): boolean {
    // Simple requests for premium/pro users
    if (userSession.subscription !== 'free' && ['magic8ball', 'fortunecookie'].includes(fortuneType)) {
      return true;
    }
    
    // AI requests always go to queue for better resource management
    if (fortuneType.startsWith('ai_') || fortuneType === 'batch_processing') {
      return false;
    }
    
    // Check system load
    const totalActive = Array.from(this.activeUsers.values())
      .reduce((sum, user) => sum + user.activeRequests.size, 0);
    
    return totalActive < this.loadBalancerConfig.maxConcurrentRequests * 0.7;
  }

  private getMaxActiveRequests(subscription: string): number {
    const limits = { 'free': 2, 'premium': 5, 'pro': 10 };
    return limits[subscription as keyof typeof limits] || 2;
  }

  private getMaxResourceCost(subscription: string): number {
    const limits = { 'free': 5, 'premium': 15, 'pro': 30 };
    return limits[subscription as keyof typeof limits] || 5;
  }

  private sortQueueByPriority(): void {
    this.globalRequestQueue.sort((a, b) => b.priority - a.priority);
  }

  private getQueuePosition(requestId: string): number {
    return this.globalRequestQueue.findIndex(req => req.id === requestId) + 1;
  }

  private getEstimatedWaitTime(): number {
    const avgProcessingTime = 2000; // 2 seconds average
    return this.globalRequestQueue.length * avgProcessingTime;
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Response handlers
  private handleOverloadResponse(res: Response): any {
    return res.status(503).json({
      success: false,
      error: 'Service temporarily unavailable',
      message: 'System is experiencing high load. Please try again in a few minutes.',
      retryAfter: 300 // 5 minutes
    });
  }

  private handleUserLimitResponse(userSession: UserSession, res: Response): any {
    return res.status(429).json({
      success: false,
      error: 'User rate limit exceeded',
      message: `You've reached your limit for ${userSession.subscription} users. Upgrade for higher limits.`,
      upgradeRequired: userSession.subscription === 'free'
    });
  }

  private handleSystemCapacityResponse(res: Response): any {
    return res.status(503).json({
      success: false,
      error: 'System at capacity',
      message: 'Please try again later when system load is lower.',
      retryAfter: 600 // 10 minutes
    });
  }

  // Public methods for monitoring
  getSystemStats(): any {
    const totalUsers = this.activeUsers.size;
    const totalActiveRequests = Array.from(this.activeUsers.values())
      .reduce((sum, user) => sum + user.activeRequests.size, 0);
    const queueLength = this.globalRequestQueue.length;
    
    return {
      totalUsers,
      totalActiveRequests,
      queueLength,
      isOverloaded: this.isOverloaded,
      circuitBreakerCount: this.circuitBreakerCount,
      lastHealthCheck: this.lastHealthCheck
    };
  }

  getUserStats(userId: string): any {
    const userSession = this.activeUsers.get(userId);
    if (!userSession) return null;

    return {
      userId: userSession.userId,
      subscription: userSession.subscription,
      activeRequests: userSession.activeRequests.size,
      totalRequests: userSession.totalRequests,
      lastActivity: userSession.lastActivity,
      priority: userSession.priority
    };
  }
}

// Export singleton instance
export const multiUserResourceManager = new MultiUserResourceManager();
export default MultiUserResourceManager;













