import { Router, Request, Response } from 'express';
import { dataCollectionOrchestrator } from '../services/dataCollectionOrchestrator';
import { webDataCollector } from '../services/webDataCollector';
import { aiTrainingService } from '../services/aiTrainingService';

const router = Router();

// Start comprehensive data collection
router.post('/start-collection', async (req: Request, res: Response) => {
  try {
    console.log('🚀 Starting comprehensive data collection...');
    
    // Start data collection from all sources
    const collectionSummary = await dataCollectionOrchestrator.startDataCollection();
    
    res.json({
      success: true,
      data: collectionSummary,
      message: `Data collection completed: ${collectionSummary.totalDataPoints} data points collected`
    });
  } catch (error) {
    console.error('Error starting data collection:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to start data collection',
      message: error.message
    });
  }
});

// Collect data from specific source
router.post('/collect-from-source', async (req: Request, res: Response) => {
  try {
    const { sourceName, sourceType } = req.body;
    
    console.log(`📊 Collecting data from ${sourceName} (${sourceType})...`);
    
    let collectedData = [];
    
    switch (sourceType) {
      case 'web':
        collectedData = await webDataCollector.collectWebData();
        break;
      case 'user':
        collectedData = await aiTrainingService.getUserInteractionData();
        break;
      case 'synthetic':
        // Generate synthetic data
        collectedData = dataCollectionOrchestrator.generateSyntheticData();
        break;
      default:
        throw new Error(`Unknown source type: ${sourceType}`);
    }
    
    res.json({
      success: true,
      data: {
        source: sourceName,
        type: sourceType,
        collectedCount: collectedData.length,
        sampleData: collectedData.slice(0, 5) // Show first 5 items
      },
      message: `Collected ${collectedData.length} data points from ${sourceName}`
    });
  } catch (error) {
    console.error('Error collecting from source:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to collect from source',
      message: error.message
    });
  }
});

// Get data collection status
router.get('/collection-status', async (req: Request, res: Response) => {
  try {
    const status = dataCollectionOrchestrator.getCollectionStatus();
    
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    console.error('Error getting collection status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get collection status',
      message: error.message
    });
  }
});

// Get data summary
router.get('/data-summary', async (req: Request, res: Response) => {
  try {
    const summary = await dataCollectionOrchestrator.getDataSummary();
    
    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Error getting data summary:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get data summary',
      message: error.message
    });
  }
});

// Save collected data to training service
router.post('/save-to-training', async (req: Request, res: Response) => {
  try {
    console.log('💾 Saving collected data to training service...');
    
    const saveResults = await dataCollectionOrchestrator.saveCollectedData();
    
    res.json({
      success: true,
      data: saveResults,
      message: `Saved ${saveResults.savedCount} training data points`
    });
  } catch (error) {
    console.error('Error saving to training service:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to save to training service',
      message: error.message
    });
  }
});

// Complete data collection and training pipeline
router.post('/full-pipeline', async (req: Request, res: Response) => {
  try {
    console.log('🔄 Starting full data collection and training pipeline...');
    
    // Step 1: Collect data from all sources
    console.log('Step 1: Collecting data from all sources...');
    const collectionSummary = await dataCollectionOrchestrator.startDataCollection();
    
    // Step 2: Save data to training service
    console.log('Step 2: Saving data to training service...');
    const saveResults = await dataCollectionOrchestrator.saveCollectedData();
    
    // Step 3: Check if we have enough data for training
    console.log('Step 3: Checking data sufficiency...');
    const trainingStats = await aiTrainingService.getTrainingStatistics();
    
    let trainingResults = null;
    if (trainingStats.totalTrainingData >= 100) {
      console.log('Step 4: Starting model training...');
      // This would trigger model training
      trainingResults = {
        status: 'ready',
        message: 'Enough data collected for training. Ready to start model training.'
      };
    } else {
      console.log('Not enough data for training yet. Need at least 100 data points.');
      trainingResults = {
        status: 'insufficient',
        message: `Need ${100 - trainingStats.totalTrainingData} more data points for training`
      };
    }
    
    res.json({
      success: true,
      data: {
        collection: collectionSummary,
        saving: saveResults,
        training: trainingResults,
        recommendations: {
          nextSteps: trainingStats.totalTrainingData >= 100 
            ? 'Start model training' 
            : 'Collect more data from additional sources',
          dataQuality: collectionSummary.quality,
          sources: collectionSummary.sources
        }
      },
      message: 'Full data collection and training pipeline completed'
    });
  } catch (error) {
    console.error('Error in full pipeline:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to complete full pipeline',
      message: error.message
    });
  }
});

// Start automatic data collection
router.post('/start-automatic', async (req: Request, res: Response) => {
  try {
    dataCollectionOrchestrator.startAutomaticCollection();
    
    res.json({
      success: true,
      message: 'Automatic data collection started'
    });
  } catch (error) {
    console.error('Error starting automatic collection:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to start automatic collection',
      message: error.message
    });
  }
});

// Stop automatic data collection
router.post('/stop-automatic', async (req: Request, res: Response) => {
  try {
    dataCollectionOrchestrator.stopAutomaticCollection();
    
    res.json({
      success: true,
      message: 'Automatic data collection stopped'
    });
  } catch (error) {
    console.error('Error stopping automatic collection:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to stop automatic collection',
      message: error.message
    });
  }
});

// Get data by category
router.get('/data-by-category', async (req: Request, res: Response) => {
  try {
    const { category, limit = 50 } = req.query;
    
    // This would filter data by category
    const filteredData = await dataCollectionOrchestrator.getDataByCategory(
      category as string,
      parseInt(limit as string)
    );
    
    res.json({
      success: true,
      data: {
        category,
        count: filteredData.length,
        data: filteredData
      }
    });
  } catch (error) {
    console.error('Error getting data by category:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get data by category',
      message: error.message
    });
  }
});

// Get data by language
router.get('/data-by-language', async (req: Request, res: Response) => {
  try {
    const { language, limit = 50 } = req.query;
    
    // This would filter data by language
    const filteredData = await dataCollectionOrchestrator.getDataByLanguage(
      language as string,
      parseInt(limit as string)
    );
    
    res.json({
      success: true,
      data: {
        language,
        count: filteredData.length,
        data: filteredData
      }
    });
  } catch (error) {
    console.error('Error getting data by language:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get data by language',
      message: error.message
    });
  }
});

// Get data quality report
router.get('/quality-report', async (req: Request, res: Response) => {
  try {
    const summary = await dataCollectionOrchestrator.getDataSummary();
    
    const qualityReport = {
      totalDataPoints: summary.totalDataPoints,
      qualityDistribution: summary.quality,
      qualityPercentage: {
        high: (summary.quality.high / summary.totalDataPoints) * 100,
        medium: (summary.quality.medium / summary.totalDataPoints) * 100,
        low: (summary.quality.low / summary.totalDataPoints) * 100
      },
      categoryDistribution: summary.categories,
      languageDistribution: summary.languages,
      recommendations: {
        needsMoreData: summary.totalDataPoints < 1000,
        qualityImprovement: summary.quality.low > summary.quality.high,
        categoryBalance: Object.keys(summary.categories).length < 5,
        languageBalance: Object.keys(summary.languages).length < 2
      }
    };
    
    res.json({
      success: true,
      data: qualityReport
    });
  } catch (error) {
    console.error('Error getting quality report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get quality report',
      message: error.message
    });
  }
});

// Export collected data
router.get('/export-data', async (req: Request, res: Response) => {
  try {
    const { format = 'json', limit = 1000 } = req.query;
    
    const summary = await dataCollectionOrchestrator.getDataSummary();
    
    res.json({
      success: true,
      data: {
        summary,
        format,
        limit: parseInt(limit as string),
        exportUrl: `/api/data-collection/export-data?format=${format}&limit=${limit}`
      }
    });
  } catch (error) {
    console.error('Error exporting data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to export data',
      message: error.message
    });
  }
});

// Health check for data collection
router.get('/health', async (req: Request, res: Response) => {
  try {
    const status = dataCollectionOrchestrator.getCollectionStatus();
    
    const health = {
      timestamp: new Date(),
      status: 'healthy',
      dataCollection: {
        isActive: status.isCollecting,
        totalSources: status.totalSources,
        activeSources: status.activeSources,
        totalDataPoints: status.totalDataPoints
      },
      recommendations: {
        readyForTraining: status.totalDataPoints >= 100,
        needsMoreData: status.totalDataPoints < 100,
        nextSteps: status.totalDataPoints >= 100 
          ? 'Start model training' 
          : 'Collect more data from additional sources'
      }
    };
    
    res.json(health);
  } catch (error) {
    console.error('Error in health check:', error);
    res.status(500).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});

export default router;













