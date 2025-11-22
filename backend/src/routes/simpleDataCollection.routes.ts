import { Router, Request, Response } from 'express';

const router = Router();

// Simple data collection endpoint
router.post('/collect-data', async (req: Request, res: Response) => {
  try {
    console.log('🚀 Starting simple data collection...');
    
    // Generate synthetic training data
    const syntheticData = [
      {
        question: "What does my future hold?",
        answer: "The cards suggest a period of growth and transformation. You are entering a new phase of your life where opportunities will present themselves. Trust your intuition and be open to change.",
        category: "tarot",
        language: "en",
        quality: 0.9,
        source: "synthetic",
        timestamp: new Date()
      },
      {
        question: "Will I find love?",
        answer: "Love is on the horizon, but patience is key. The universe is preparing someone special for you. Focus on self-love and personal growth, and the right person will appear when you least expect it.",
        category: "tarot",
        language: "en",
        quality: 0.85,
        source: "synthetic",
        timestamp: new Date()
      },
      {
        question: "What should I focus on?",
        answer: "Focus on your inner wisdom and intuition. The answers you seek are already within you. Take time for meditation and self-reflection to connect with your higher self.",
        category: "spiritual",
        language: "en",
        quality: 0.8,
        source: "synthetic",
        timestamp: new Date()
      },
      {
        question: "How will my career develop?",
        answer: "Your career is entering a positive phase. New opportunities for advancement are coming. Stay focused on your goals and be ready to take calculated risks when they present themselves.",
        category: "horoscope",
        language: "en",
        quality: 0.75,
        source: "synthetic",
        timestamp: new Date()
      },
      {
        question: "What does my life path number mean?",
        answer: "Your life path number indicates strong leadership qualities and a natural ability to inspire others. You are meant to guide and help people on their spiritual journey.",
        category: "numerology",
        language: "en",
        quality: 0.88,
        source: "synthetic",
        timestamp: new Date()
      },
      {
        question: "Will I overcome my challenges?",
        answer: "Yes, you have the strength to overcome any challenge. The universe is testing your resilience, and you are stronger than you think. Trust in your abilities and keep moving forward.",
        category: "spiritual",
        language: "en",
        quality: 0.82,
        source: "synthetic",
        timestamp: new Date()
      },
      {
        question: "What does my horoscope say today?",
        answer: "Today is a day for reflection and planning. The stars suggest taking a step back to evaluate your current path and make necessary adjustments for future success.",
        category: "horoscope",
        language: "en",
        quality: 0.78,
        source: "synthetic",
        timestamp: new Date()
      },
      {
        question: "How can I improve my relationships?",
        answer: "Focus on communication and understanding. Listen more than you speak, and try to see situations from others' perspectives. Compassion and empathy will strengthen your relationships.",
        category: "spiritual",
        language: "en",
        quality: 0.86,
        source: "synthetic",
        timestamp: new Date()
      },
      {
        question: "What is my destiny?",
        answer: "Your destiny is to be a beacon of light for others. You have a special gift for helping people find their way. Trust in your purpose and continue to share your wisdom with the world.",
        category: "spiritual",
        language: "en",
        quality: 0.91,
        source: "synthetic",
        timestamp: new Date()
      },
      {
        question: "Should I take this opportunity?",
        answer: "The signs point to yes, but proceed with caution. This opportunity aligns with your higher purpose, but make sure to evaluate all aspects before committing. Trust your intuition.",
        category: "tarot",
        language: "en",
        quality: 0.83,
        source: "synthetic",
        timestamp: new Date()
      }
    ];

    // Calculate statistics
    const categories = syntheticData.reduce((acc: any, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {});

    const languages = syntheticData.reduce((acc: any, item) => {
      acc[item.language] = (acc[item.language] || 0) + 1;
      return acc;
    }, {});

    const qualityStats = syntheticData.reduce((acc: any, item) => {
      if (item.quality >= 0.8) acc.high = (acc.high || 0) + 1;
      else if (item.quality >= 0.6) acc.medium = (acc.medium || 0) + 1;
      else acc.low = (acc.low || 0) + 1;
      return acc;
    }, {});

    const summary = {
      totalDataPoints: syntheticData.length,
      categories,
      languages,
      quality: qualityStats,
      sources: {
        synthetic: syntheticData.length
      },
      lastUpdated: new Date()
    };

    console.log(`✅ Data collection completed: ${syntheticData.length} data points collected`);

    res.json({
      success: true,
      data: summary,
      message: `Successfully collected ${syntheticData.length} data points`,
      sampleData: syntheticData.slice(0, 3) // Show first 3 items
    });
  } catch (error) {
    console.error('Error in data collection:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to collect data',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get collection status
router.get('/status', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      isCollecting: false,
      totalSources: 1,
      activeSources: 1,
      totalDataPoints: 0,
      lastCollection: null,
      config: {
        maxDataPoints: 1000,
        qualityThreshold: 0.7,
        collectionInterval: 24,
        autoCollection: false
      }
    }
  });
});

// Health check
router.get('/health', (req: Request, res: Response) => {
  res.json({
    timestamp: new Date(),
    status: 'healthy',
    dataCollection: {
      isActive: false,
      totalSources: 1,
      activeSources: 1,
      totalDataPoints: 0
    },
    recommendations: {
      readyForTraining: false,
      needsMoreData: true,
      nextSteps: 'Start data collection to gather training data'
    }
  });
});

export default router;













