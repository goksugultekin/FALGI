import Redis from 'ioredis';

class CacheService {
  private redis: Redis;
  private defaultTTL: number = 3600; // 1 hour

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
    } as any);

    this.redis.on('error', (err) => {
      console.error('Redis connection error:', err);
    });
  }

  // Set cache with TTL
  async set(key: string, value: any, ttl: number = this.defaultTTL): Promise<void> {
    try {
      const serializedValue = JSON.stringify(value);
      await this.redis.setex(key, ttl, serializedValue);
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }

  // Get from cache
  async get(key: string): Promise<any> {
    try {
      const value = await this.redis.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  // Delete from cache
  async del(key: string): Promise<void> {
    try {
      await this.redis.del(key);
    } catch (error) {
      console.error('Cache delete error:', error);
    }
  }

  // Delete multiple keys with pattern
  async delPattern(pattern: string): Promise<void> {
    try {
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
    } catch (error) {
      console.error('Cache delete pattern error:', error);
    }
  }

  // Check if key exists
  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.redis.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Cache exists error:', error);
      return false;
    }
  }

  // Set with expiration
  async setex(key: string, value: any, ttl: number): Promise<void> {
    await this.set(key, value, ttl);
  }

  // Get or set pattern
  async getOrSet(key: string, fetchFn: () => Promise<any>, ttl: number = this.defaultTTL): Promise<any> {
    try {
      let value = await this.get(key);
      if (value === null) {
        value = await fetchFn();
        if (value !== null) {
          await this.set(key, value, ttl);
        }
      }
      return value;
    } catch (error) {
      console.error('Cache getOrSet error:', error);
      return await fetchFn();
    }
  }

  // Cache for fortune readings
  async cacheFortuneReading(userId: string, type: string, params: any, result: any): Promise<void> {
    const key = `fortune:${userId}:${type}:${JSON.stringify(params)}`;
    await this.set(key, result, 1800); // 30 minutes
  }

  // Get cached fortune reading
  async getCachedFortuneReading(userId: string, type: string, params: any): Promise<any> {
    const key = `fortune:${userId}:${type}:${JSON.stringify(params)}`;
    return await this.get(key);
  }

  // Cache for user stats
  async cacheUserStats(userId: string, stats: any): Promise<void> {
    const key = `user:${userId}:stats`;
    await this.set(key, stats, 300); // 5 minutes
  }

  // Get cached user stats
  async getCachedUserStats(userId: string): Promise<any> {
    const key = `user:${userId}:stats`;
    return await this.get(key);
  }

  // Cache for horoscope data
  async cacheHoroscope(zodiacSign: string, period: string, result: any): Promise<void> {
    const key = `horoscope:${zodiacSign}:${period}:${new Date().toISOString().split('T')[0]}`;
    await this.set(key, result, 86400); // 24 hours
  }

  // Get cached horoscope
  async getCachedHoroscope(zodiacSign: string, period: string): Promise<any> {
    const key = `horoscope:${zodiacSign}:${period}:${new Date().toISOString().split('T')[0]}`;
    return await this.get(key);
  }

  // Invalidate user cache
  async invalidateUserCache(userId: string): Promise<void> {
    await this.delPattern(`user:${userId}:*`);
  }

  // Invalidate fortune cache
  async invalidateFortuneCache(userId: string): Promise<void> {
    await this.delPattern(`fortune:${userId}:*`);
  }

  // Get cache statistics
  async getStats(): Promise<any> {
    try {
      const info = await this.redis.info('memory');
      const keyspace = await this.redis.info('keyspace');
      return { info, keyspace };
    } catch (error) {
      console.error('Cache stats error:', error);
      return null;
    }
  }

  // Clear all cache
  async clearAll(): Promise<void> {
    try {
      await this.redis.flushall();
    } catch (error) {
      console.error('Cache clear all error:', error);
    }
  }
}

// Export singleton instance
export const cacheService = new CacheService();
export default cacheService;
