// iOS-specific configuration for Fortune App
export const iOSConfig = {
  // API Configuration
  api: {
    baseURL: process.env.IOS_API_BASE_URL || 'https://api.fortuneapp.com',
    timeout: 30000, // 30 seconds
    retryAttempts: 3,
    retryDelay: 1000, // 1 second
  },

  // Rate Limiting for iOS
  rateLimits: {
    // More generous limits for mobile users
    general: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 200, // Increased for mobile
    },
    auth: {
      windowMs: 15 * 60 * 1000,
      max: 10, // More auth attempts for mobile
    },
    fortune: {
      free: 20, // 20 readings per hour for free users
      premium: 200, // 200 readings per hour for premium
      pro: 1000, // 1000 readings per hour for pro
    },
    ai: {
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 100, // More AI requests for mobile
    }
  },

  // Mobile-specific features
  mobile: {
    pushNotifications: true,
    offlineMode: true,
    caching: {
      enabled: true,
      ttl: 3600, // 1 hour cache
      maxSize: 100, // 100 cached items
    },
    analytics: {
      enabled: true,
      trackUserJourney: true,
      trackReadingPatterns: true,
    }
  },

  // iOS-specific optimizations
  ios: {
    appStore: {
      reviewPrompt: {
        enabled: true,
        triggerAfterReadings: 5,
        cooldownDays: 30,
      },
      inAppPurchases: {
        premiumMonthly: 'com.fortuneapp.premium.monthly',
        premiumYearly: 'com.fortuneapp.premium.yearly',
        proMonthly: 'com.fortuneapp.pro.monthly',
        proYearly: 'com.fortuneapp.pro.yearly',
      }
    },
    deepLinking: {
      enabled: true,
      scheme: 'fortuneapp',
      universalLinks: 'https://fortuneapp.com',
    },
    haptics: {
      enabled: true,
      cardDraw: 'medium',
      readingComplete: 'success',
      error: 'error',
    }
  },

  // Content optimization for mobile
  content: {
    maxReadingLength: 2000, // Shorter readings for mobile
    imageOptimization: true,
    lazyLoading: true,
    compression: true,
  },

  // Security for mobile
  security: {
    jwtExpiry: '7d',
    refreshTokenExpiry: '30d',
    biometricAuth: true,
    deviceFingerprinting: true,
  }
};

export default iOSConfig;














