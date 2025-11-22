import { Router, Request, Response } from 'express';

const router = Router();

// Simple test endpoint
router.get('/test', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Data collection routes are working!',
    timestamp: new Date()
  });
});

// Simple data collection test
router.post('/start-simple', async (req: Request, res: Response) => {
  try {
    // Generate some test data
    const testData = [
      {
        question: "What does my future hold?",
        answer: "The cards suggest a period of growth and transformation.",
        category: "tarot",
        language: "en",
        quality: 0.8,
        source: "test",
        timestamp: new Date()
      },
      {
        question: "Will I find love?",
        answer: "Love is on the horizon, but patience is key.",
        category: "tarot", 
        language: "en",
        quality: 0.9,
        source: "test",
        timestamp: new Date()
      },
      {
        question: "What should I focus on?",
        answer: "Focus on your inner wisdom and intuition.",
        category: "spiritual",
        language: "en", 
        quality: 0.7,
        source: "test",
        timestamp: new Date()
      }
    ];

    res.json({
      success: true,
      data: {
        totalCollected: testData.length,
        categories: {
          tarot: 2,
          spiritual: 1
        },
        languages: {
          en: 3
        },
        quality: {
          high: 2,
          medium: 1,
          low: 0
        },
        testData: testData
      },
      message: `Successfully collected ${testData.length} test data points`
    });
  } catch (error) {
    console.error('Error in simple data collection:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to collect test data',
      message: error.message
    });
  }
});

export default router;













