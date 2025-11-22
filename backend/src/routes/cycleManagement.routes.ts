import express from 'express';
import { aiTrainingPipeline } from '../services/aiTrainingPipeline';
import { cycleDetectionService } from '../services/cycleDetectionService';

const router = express.Router();

// Start a new training cycle
router.post('/start-cycle', async (req, res) => {
  try {
    const { isRedo, parentCycleId } = req.body;
    
    const result = await aiTrainingPipeline.runTrainingCycle(isRedo, parentCycleId);
    
    if (result.cycleBlocked) {
      return res.status(409).json({
        success: false,
        message: result.message,
        cycleBlocked: true
      });
    }
    
    res.json({
      success: true,
      message: 'Training cycle started successfully',
      cycleId: result.cycleId,
      data: result
    });
  } catch (error) {
    console.error('Error starting training cycle:', error);
    res.status(500).json({
      success: false,
      message: 'Error starting training cycle',
      error: error.message
    });
  }
});

// Handle redo operation
router.post('/redo/:cycleId', async (req, res) => {
  try {
    const { cycleId } = req.params;
    
    // Check if cycle can be redone
    const canRedo = await aiTrainingPipeline.canRedo(cycleId);
    if (!canRedo.canRedo) {
      return res.status(400).json({
        success: false,
        message: canRedo.reason,
        canRedo: false
      });
    }
    
    // Handle redo
    const result = await aiTrainingPipeline.handleRedo(cycleId);
    
    if (result.cycleBlocked) {
      return res.status(409).json({
        success: false,
        message: result.message,
        cycleBlocked: true
      });
    }
    
    res.json({
      success: true,
      message: 'Redo operation started successfully',
      cycleId: result.cycleId,
      data: result
    });
  } catch (error) {
    console.error('Error handling redo:', error);
    res.status(500).json({
      success: false,
      message: 'Error handling redo operation',
      error: error.message
    });
  }
});

// Check if cycle can be redone
router.get('/can-redo/:cycleId', async (req, res) => {
  try {
    const { cycleId } = req.params;
    
    const result = await aiTrainingPipeline.canRedo(cycleId);
    
    res.json({
      success: true,
      canRedo: result.canRedo,
      reason: result.reason
    });
  } catch (error) {
    console.error('Error checking redo eligibility:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking redo eligibility',
      error: error.message
    });
  }
});

// Get cycle information
router.get('/cycle/:cycleId', async (req, res) => {
  try {
    const { cycleId } = req.params;
    
    const cycleInfo = aiTrainingPipeline.getCycleInfo(cycleId);
    
    if (!cycleInfo) {
      return res.status(404).json({
        success: false,
        message: 'Cycle not found'
      });
    }
    
    res.json({
      success: true,
      cycle: cycleInfo
    });
  } catch (error) {
    console.error('Error getting cycle info:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting cycle information',
      error: error.message
    });
  }
});

// Get all active cycles
router.get('/active-cycles', async (req, res) => {
  try {
    const activeCycles = aiTrainingPipeline.getActiveCycles();
    
    res.json({
      success: true,
      activeCycles,
      count: activeCycles.length
    });
  } catch (error) {
    console.error('Error getting active cycles:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting active cycles',
      error: error.message
    });
  }
});

// Get cycle history
router.get('/cycle-history', async (req, res) => {
  try {
    const { limit = 50, status } = req.query;
    
    let cycleHistory = aiTrainingPipeline.getCycleHistory();
    
    // Filter by status if provided
    if (status) {
      cycleHistory = cycleHistory.filter(cycle => cycle.status === status);
    }
    
    // Limit results
    if (limit) {
      cycleHistory = cycleHistory.slice(0, parseInt(limit as string));
    }
    
    res.json({
      success: true,
      cycleHistory,
      count: cycleHistory.length
    });
  } catch (error) {
    console.error('Error getting cycle history:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting cycle history',
      error: error.message
    });
  }
});

// Cancel a cycle
router.post('/cancel/:cycleId', async (req, res) => {
  try {
    const { cycleId } = req.params;
    
    const result = await aiTrainingPipeline.forceCancelCycle(cycleId);
    
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }
    
    res.json({
      success: true,
      message: 'Cycle cancelled successfully'
    });
  } catch (error) {
    console.error('Error cancelling cycle:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling cycle',
      error: error.message
    });
  }
});

// Get training statistics with cycle info
router.get('/training-stats', async (req, res) => {
  try {
    const stats = await aiTrainingPipeline.getTrainingStatistics();
    
    res.json({
      success: true,
      statistics: stats
    });
  } catch (error) {
    console.error('Error getting training statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting training statistics',
      error: error.message
    });
  }
});

// Get cycle detection configuration
router.get('/config', async (req, res) => {
  try {
    const config = cycleDetectionService.getConfig();
    
    res.json({
      success: true,
      config
    });
  } catch (error) {
    console.error('Error getting cycle detection config:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting cycle detection configuration',
      error: error.message
    });
  }
});

// Update cycle detection configuration
router.put('/config', async (req, res) => {
  try {
    const { config } = req.body;
    
    cycleDetectionService.updateConfig(config);
    
    res.json({
      success: true,
      message: 'Cycle detection configuration updated successfully'
    });
  } catch (error) {
    console.error('Error updating cycle detection config:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating cycle detection configuration',
      error: error.message
    });
  }
});

// Get cycle detection status
router.get('/status', async (req, res) => {
  try {
    const status = {
      activeCycles: aiTrainingPipeline.getActiveCycles(),
      cycleHistory: aiTrainingPipeline.getCycleHistory(),
      config: cycleDetectionService.getConfig(),
      trainingStatus: aiTrainingPipeline.getTrainingStatus()
    };
    
    res.json({
      success: true,
      status
    });
  } catch (error) {
    console.error('Error getting cycle detection status:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting cycle detection status',
      error: error.message
    });
  }
});

export default router;








