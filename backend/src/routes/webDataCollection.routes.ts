import { Router, Request, Response } from 'express';
import { webDataCollector } from '../services/webDataCollector';
import { aiTrainingService } from '../services/aiTrainingService';
import { trainingOrchestrator } from '../services/trainingOrchestrator';

const router = Router();

// Collect data from web sources
router.post('/collect-web-data', async (req: Request, res: Response) => {
  try {
    console.log('Starting web data collection...');
    
    // Collect data from all configured sources
    const collectedData = await webDataCollector.collectWebData();
    
    res.json({
      success: true,
      data: {
        totalCollected: collectedData.length,
        sources: collectedData.map(item => item.source),
        categories: [...new Set(collectedData.map(item => item.category))],
        collectedData: collectedData.slice(0, 10) // Show first 10 items
      },
      message: `Successfully collected ${collectedData.length} data points from web sources`
    });
  } catch (error) {
    console.error('Error collecting web data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to collect web data',
      message: error.message
    });
  }
});

// Process collected web data for training
router.post('/process-web-data', async (req: Request, res: Response) => {
  try {
    console.log('Processing web data for training...');
    
    // Process collected data
    const processedData = await webDataCollector.processCollectedData();
    
    res.json({
      success: true,
      data: {
        totalProcessed: processedData.length,
        categories: [...new Set(processedData.map(item => item.category))],
        sentiments: [...new Set(processedData.map(item => item.sentiment))],
        complexities: [...new Set(processedData.map(item => item.complexity))],
        sampleData: processedData.slice(0, 5) // Show first 5 processed items
      },
      message: `Successfully processed ${processedData.length} data points`
    });
  } catch (error) {
    console.error('Error processing web data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process web data',
      message: error.message
    });
  }
});

// Save web data to training service
router.post('/save-web-data', async (req: Request, res: Response) => {
  try {
    console.log('Saving web data to training service...');
    
    // Save collected data to training service
    const saveResults = await webDataCollector.saveToTrainingService();
    
    res.json({
      success: true,
      data: saveResults,
      message: `Successfully saved ${saveResults.savedCount} training data points`
    });
  } catch (error) {
    console.error('Error saving web data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to save web data',
      message: error.message
    });
  }
});

// Complete web data collection and training pipeline
router.post('/full-web-training', async (req: Request, res: Response) => {
  try {
    console.log('Starting full web data collection and training pipeline...');
    
    // Step 1: Collect web data
    console.log('Step 1: Collecting web data...');
    const collectedData = await webDataCollector.collectWebData();
    
    // Step 2: Process data
    console.log('Step 2: Processing data...');
    const processedData = await webDataCollector.processCollectedData();
    
    // Step 3: Save to training service
    console.log('Step 3: Saving to training service...');
    const saveResults = await webDataCollector.saveToTrainingService();
    
    // Step 4: Start training (if enough data)
    let trainingResults = null;
    if (saveResults.savedCount >= 100) {
      console.log('Step 4: Starting model training...');
      trainingResults = await trainingOrchestrator.runComprehensiveTraining();
    } else {
      console.log('Not enough data for training yet. Need at least 100 data points.');
    }
    
    res.json({
      success: true,
      data: {
        collection: {
          totalCollected: collectedData.length,
          sources: [...new Set(collectedData.map(item => item.source))],
          categories: [...new Set(collectedData.map(item => item.category))]
        },
        processing: {
          totalProcessed: processedData.length,
          sentiments: [...new Set(processedData.map(item => item.sentiment))],
          complexities: [...new Set(processedData.map(item => item.complexity))]
        },
        saving: saveResults,
        training: trainingResults
      },
      message: 'Full web data collection and training pipeline completed'
    });
  } catch (error) {
    console.error('Error in full web training pipeline:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to complete web training pipeline',
      message: error.message
    });
  }
});

// Get web data collection status
router.get('/collection-status', async (req: Request, res: Response) => {
  try {
    const status = webDataCollector.getCollectionStatus();
    const collectedData = webDataCollector.getCollectedData();
    
    res.json({
      success: true,
      data: {
        status,
        collectedData: collectedData.slice(0, 10), // Show first 10 items
        totalCollected: collectedData.length,
        categories: [...new Set(collectedData.map(item => item.category))],
        sources: [...new Set(collectedData.map(item => item.source))]
      }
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

// Get collected web data
router.get('/collected-data', async (req: Request, res: Response) => {
  try {
    const { limit = 50, category, source } = req.query;
    
    let collectedData = webDataCollector.getCollectedData();
    
    // Filter by category if specified
    if (category) {
      collectedData = collectedData.filter(item => item.category === category);
    }
    
    // Filter by source if specified
    if (source) {
      collectedData = collectedData.filter(item => item.source === source);
    }
    
    // Limit results
    const limitNum = parseInt(limit as string);
    collectedData = collectedData.slice(0, limitNum);
    
    res.json({
      success: true,
      data: {
        collectedData,
        total: webDataCollector.getCollectedData().length,
        filtered: collectedData.length,
        categories: [...new Set(webDataCollector.getCollectedData().map(item => item.category))],
        sources: [...new Set(webDataCollector.getCollectedData().map(item => item.source))]
      }
    });
  } catch (error) {
    console.error('Error getting collected data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get collected data',
      message: error.message
    });
  }
});

// Clear collected web data
router.delete('/clear-collected-data', async (req: Request, res: Response) => {
  try {
    webDataCollector.clearCollectedData();
    
    res.json({
      success: true,
      message: 'Collected web data cleared successfully'
    });
  } catch (error) {
    console.error('Error clearing collected data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to clear collected data',
      message: error.message
    });
  }
});

// Add custom data source
router.post('/add-data-source', async (req: Request, res: Response) => {
  try {
    const { name, url, type, selectors, parser } = req.body;
    
    const newSource = {
      name,
      url,
      type,
      selectors,
      parser: parser || 'default'
    };
    
    webDataCollector.addDataSource(newSource);
    
    res.json({
      success: true,
      message: `Data source '${name}' added successfully`
    });
  } catch (error) {
    console.error('Error adding data source:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add data source',
      message: error.message
    });
  }
});

// Remove data source
router.delete('/remove-data-source/:name', async (req: Request, res: Response) => {
  try {
    const { name } = req.params;
    
    webDataCollector.removeDataSource(name);
    
    res.json({
      success: true,
      message: `Data source '${name}' removed successfully`
    });
  } catch (error) {
    console.error('Error removing data source:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to remove data source',
      message: error.message
    });
  }
});

// Test data source
router.post('/test-data-source', async (req: Request, res: Response) => {
  try {
    const { url, selectors } = req.body;
    
    // Test fetching data from source
    const response = await fetch(url);
    const html = await response.text();
    
    // Basic parsing test
    const $ = require('cheerio').load(html);
    const testData = [];
    
    $(selectors.questions).each((index, element) => {
      const question = $(element).text().trim();
      if (question) {
        testData.push({ question, index });
      }
    });
    
    res.json({
      success: true,
      data: {
        testData: testData.slice(0, 5), // Show first 5 items
        totalFound: testData.length,
        url,
        selectors
      },
      message: `Found ${testData.length} potential data points from source`
    });
  } catch (error) {
    console.error('Error testing data source:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to test data source',
      message: error.message
    });
  }
});

// Get training statistics after web data collection
router.get('/training-stats', async (req: Request, res: Response) => {
  try {
    const trainingStats = await aiTrainingService.getTrainingStatistics();
    const collectionStatus = webDataCollector.getCollectionStatus();
    
    res.json({
      success: true,
      data: {
        training: trainingStats,
        webCollection: collectionStatus,
        recommendations: {
          needsMoreData: trainingStats.totalTrainingData < 100,
          dataQuality: trainingStats.averageRating > 3 ? 'good' : 'needs improvement',
          nextSteps: trainingStats.totalTrainingData < 100 
            ? 'Collect more web data or user interactions' 
            : 'Ready for model training'
        }
      }
    });
  } catch (error) {
    console.error('Error getting training stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get training stats',
      message: error.message
    });
  }
});

export default router;













