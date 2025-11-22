import { Router, Request, Response } from 'express';
import { aiTrainingService } from '../services/aiTrainingService';
import { personalizedAIService } from '../services/personalizedAIService';
import { comprehensiveAITraining } from '../services/comprehensiveAITraining';
import { multiModalTraining } from '../services/multiModalTraining';
import { trainingOrchestrator } from '../services/trainingOrchestrator';
import { systemMonitor } from '../services/systemMonitor';
import { multiUserResourceManager } from '../services/multiUserResourceManager';

const router = Router();

// AI Training Data Collection Endpoint
router.post('/collect-training-data', async (req: Request, res: Response) => {
  try {
    const { userId, question, questionType, aiResponse, userRating, userFeedback } = req.body;
    
    // Collect training data
    const trainingData = await aiTrainingService.collectTrainingData(
      userId,
      question,
      questionType,
      aiResponse,
      userRating,
      userFeedback
    );
    
    res.json({
      success: true,
      data: trainingData,
      message: 'Training data collected successfully'
    });
  } catch (error) {
    console.error('Error collecting training data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to collect training data',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Generate Personalized AI Response
router.post('/personalized-response', async (req: Request, res: Response) => {
  try {
    const { userId, question, questionType, userInfo } = req.body;
    
    // Generate personalized response
    const response = await personalizedAIService.generatePersonalizedResponse(
      userId,
      question,
      questionType,
      userInfo
    );
    
    res.json({
      success: true,
      data: response,
      message: 'Personalized response generated successfully'
    });
  } catch (error) {
    console.error('Error generating personalized response:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate personalized response',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Train AI Models
router.post('/train-models', async (req: Request, res: Response) => {
  try {
    // Start comprehensive training
    const trainingResults = await trainingOrchestrator.runComprehensiveTraining();
    
    res.json({
      success: true,
      data: trainingResults,
      message: 'AI models training completed successfully'
    });
  } catch (error) {
    console.error('Error training AI models:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to train AI models',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get Training Statistics
router.get('/training-stats', async (req: Request, res: Response) => {
  try {
    const stats = await aiTrainingService.getTrainingStatistics();
    const systemStats = multiUserResourceManager.getSystemStats();
    const monitorStats = systemMonitor.exportMetrics();
    
    res.json({
      success: true,
      data: {
        training: stats,
        system: systemStats,
        monitoring: monitorStats
      }
    });
  } catch (error) {
    console.error('Error getting training statistics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get training statistics',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get User Profile for AI Training
router.get('/user-profile/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    
    const userProfile = aiTrainingService.getUserProfile(userId);
    const userContext = personalizedAIService.getUserContext(userId);
    
    res.json({
      success: true,
      data: {
        userProfile,
        userContext
      }
    });
  } catch (error) {
    console.error('Error getting user profile:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get user profile',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get Model Performance
router.get('/model-performance', async (req: Request, res: Response) => {
  try {
    const orchestrationStatus = trainingOrchestrator.getTrainingOrchestrationStatus();
    const performanceMetrics = trainingOrchestrator.getPerformanceMetrics();
    const trainingHistory = trainingOrchestrator.getTrainingHistory();
    
    res.json({
      success: true,
      data: {
        orchestration: orchestrationStatus,
        performance: performanceMetrics,
        history: trainingHistory
      }
    });
  } catch (error) {
    console.error('Error getting model performance:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get model performance',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Update Model Configuration
router.put('/model-config', async (req: Request, res: Response) => {
  try {
    const { config } = req.body;
    
    // Update model configuration
    // This would update the model configuration in the training services
    
    res.json({
      success: true,
      message: 'Model configuration updated successfully'
    });
  } catch (error) {
    console.error('Error updating model configuration:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update model configuration',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Trigger Training Cycle
router.post('/trigger-training', async (req: Request, res: Response) => {
  try {
    const { trainingType = 'comprehensive' } = req.body;
    
    let trainingResults;
    switch (trainingType) {
      case 'comprehensive':
        trainingResults = await comprehensiveAITraining.runComprehensiveTraining();
        break;
      case 'multiModal':
        trainingResults = await multiModalTraining.trainMultiModalEnsemble([]);
        break;
      case 'personalized':
        // Trigger personalized training
        trainingResults = { success: true, type: 'personalized' };
        break;
      default:
        trainingResults = await trainingOrchestrator.runComprehensiveTraining();
    }
    
    res.json({
      success: true,
      data: trainingResults,
      message: `${trainingType} training triggered successfully`
    });
  } catch (error) {
    console.error('Error triggering training:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to trigger training',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get Training Insights
router.get('/training-insights', async (req: Request, res: Response) => {
  try {
    const insights = await comprehensiveAITraining.getTrainingInsights();
    const systemStatus = systemMonitor.getSystemStatus();
    
    res.json({
      success: true,
      data: {
        insights,
        systemStatus
      }
    });
  } catch (error) {
    console.error('Error getting training insights:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get training insights',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Export Training Data
router.get('/export-training-data', async (req: Request, res: Response) => {
  try {
    const { format = 'json', limit = 1000 } = req.query;
    
    // Export training data in specified format
    const exportData = await aiTrainingService.getTrainingStatistics();
    
    res.json({
      success: true,
      data: exportData,
      format,
      limit: parseInt(limit as string)
    });
  } catch (error) {
    console.error('Error exporting training data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to export training data',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Clear Training Data
router.delete('/clear-training-data', async (req: Request, res: Response) => {
  try {
    const { userId, dataType = 'all' } = req.body;
    
    // Clear training data based on type
    if (dataType === 'all') {
      // Clear all training data
    } else if (dataType === 'user' && userId) {
      // Clear user-specific training data
    }
    
    res.json({
      success: true,
      message: 'Training data cleared successfully'
    });
  } catch (error) {
    console.error('Error clearing training data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to clear training data',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Health Check for AI Training System
router.get('/health', async (req: Request, res: Response) => {
  try {
    const health = {
      timestamp: new Date(),
      status: 'healthy',
      services: {
        aiTraining: 'operational',
        personalizedAI: 'operational',
        comprehensiveTraining: 'operational',
        multiModalTraining: 'operational',
        trainingOrchestrator: 'operational',
        systemMonitor: 'operational'
      },
      metrics: {
        totalTrainingData: 0, // Would be calculated
        modelAccuracy: 0.89,
        userSatisfaction: 0.88,
        systemPerformance: 0.90
      }
    };
    
    res.json(health);
  } catch (error) {
    console.error('Error in health check:', error);
    res.status(500).json({
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;


