import mongoose from 'mongoose';

interface TrainingCycle {
  cycleId: string;
  startTime: Date;
  endTime?: Date;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  phase: string;
  previousCycles: string[];
  retryCount: number;
  maxRetries: number;
  isRedo: boolean;
  parentCycleId?: string;
  metadata: {
    dataPoints: number;
    modelVersion: string;
    performance: any;
    [key: string]: any;
  };
}

interface CycleDetectionConfig {
  maxRetries: number;
  cycleTimeout: number; // milliseconds
  similarityThreshold: number; // 0-1
  maxConsecutiveFailures: number;
  enableRedo: boolean;
  maxRedoDepth: number;
}

class CycleDetectionService {
  private activeCycles: Map<string, TrainingCycle> = new Map();
  private cycleHistory: TrainingCycle[] = [];
  private config: CycleDetectionConfig;
  private cycleSchema: mongoose.Schema;

  constructor() {
    this.config = {
      maxRetries: 3,
      cycleTimeout: 30 * 60 * 1000, // 30 minutes
      similarityThreshold: 0.8,
      maxConsecutiveFailures: 5,
      enableRedo: true,
      maxRedoDepth: 3
    };

    this.cycleSchema = new mongoose.Schema({
      cycleId: { type: String, required: true, unique: true },
      startTime: { type: Date, required: true },
      endTime: Date,
      status: { 
        type: String, 
        enum: ['running', 'completed', 'failed', 'cancelled'],
        required: true 
      },
      phase: { type: String, required: true },
      previousCycles: [String],
      retryCount: { type: Number, default: 0 },
      maxRetries: { type: Number, default: 3 },
      isRedo: { type: Boolean, default: false },
      parentCycleId: String,
      metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
    }, { timestamps: true });

    this.initializeCycleDetection();
  }

  // Initialize cycle detection system
  private async initializeCycleDetection(): Promise<void> {
    try {
      // Clean up any stuck cycles from previous runs
      await this.cleanupStuckCycles();
      
      // Load recent cycle history
      await this.loadCycleHistory();
      
      console.log('Cycle detection service initialized');
    } catch (error) {
      console.error('Error initializing cycle detection:', error);
    }
  }

  // Start a new training cycle with cycle detection
  async startTrainingCycle(
    phase: string,
    metadata: any = {},
    isRedo: boolean = false,
    parentCycleId?: string
  ): Promise<{ cycleId: string; canProceed: boolean; reason?: string }> {
    try {
      const cycleId = this.generateCycleId();
      
      // Check for potential cycles
      const cycleCheck = await this.detectPotentialCycle(phase, metadata);
      
      if (!cycleCheck.canProceed) {
        return {
          cycleId: '',
          canProceed: false,
          reason: cycleCheck.reason
        };
      }

      // Check redo limits
      if (isRedo && parentCycleId) {
        const redoDepth = await this.calculateRedoDepth(parentCycleId);
        if (redoDepth >= this.config.maxRedoDepth) {
          return {
            cycleId: '',
            canProceed: false,
            reason: `Maximum redo depth (${this.config.maxRedoDepth}) exceeded`
          };
        }
      }

      // Create new cycle
      const cycle: TrainingCycle = {
        cycleId,
        startTime: new Date(),
        status: 'running',
        phase,
        previousCycles: cycleCheck.similarCycles || [],
        retryCount: 0,
        maxRetries: this.config.maxRetries,
        isRedo,
        parentCycleId,
        metadata
      };

      // Store cycle
      this.activeCycles.set(cycleId, cycle);
      await this.saveCycle(cycle);

      // Set timeout for cycle
      this.setCycleTimeout(cycleId);

      console.log(`Training cycle ${cycleId} started for phase: ${phase}`);
      
      return {
        cycleId,
        canProceed: true
      };
    } catch (error) {
      console.error('Error starting training cycle:', error);
      throw error;
    }
  }

  // Detect potential cycles before starting
  private async detectPotentialCycle(
    phase: string, 
    metadata: any
  ): Promise<{ canProceed: boolean; reason?: string; similarCycles?: string[] }> {
    try {
      // Check for recent similar cycles
      const recentCycles = await this.getRecentCycles(24 * 60 * 60 * 1000); // Last 24 hours
      
      const similarCycles = recentCycles.filter(cycle => {
        // Check if same phase
        if (cycle.phase !== phase) return false;
        
        // Check if similar metadata
        const similarity = this.calculateSimilarity(cycle.metadata, metadata);
        return similarity >= this.config.similarityThreshold;
      });

      // Check for too many similar cycles
      if (similarCycles.length >= 3) {
        return {
          canProceed: false,
          reason: `Too many similar cycles detected (${similarCycles.length}). Potential infinite loop.`,
          similarCycles: similarCycles.map(c => c.cycleId)
        };
      }

      // Check for consecutive failures
      const consecutiveFailures = this.countConsecutiveFailures(recentCycles);
      if (consecutiveFailures >= this.config.maxConsecutiveFailures) {
        return {
          canProceed: false,
          reason: `Too many consecutive failures (${consecutiveFailures}). System may be in error state.`
        };
      }

      // Check for active cycles in same phase
      const activeInPhase = Array.from(this.activeCycles.values())
        .filter(cycle => cycle.phase === phase && cycle.status === 'running');
      
      if (activeInPhase.length > 0) {
        return {
          canProceed: false,
          reason: `Another cycle is already running in phase: ${phase}`
        };
      }

      return {
        canProceed: true,
        similarCycles: similarCycles.map(c => c.cycleId)
      };
    } catch (error) {
      console.error('Error detecting potential cycle:', error);
      return { canProceed: false, reason: 'Error in cycle detection' };
    }
  }

  // Complete a training cycle
  async completeTrainingCycle(
    cycleId: string, 
    status: 'completed' | 'failed' | 'cancelled',
    finalMetadata: any = {}
  ): Promise<void> {
    try {
      const cycle = this.activeCycles.get(cycleId);
      if (!cycle) {
        throw new Error(`Cycle ${cycleId} not found`);
      }

      // Update cycle
      cycle.status = status;
      cycle.endTime = new Date();
      cycle.metadata = { ...cycle.metadata, ...finalMetadata };

      // Save to history
      this.cycleHistory.push({ ...cycle });
      await this.saveCycle(cycle);

      // Remove from active cycles
      this.activeCycles.delete(cycleId);

      console.log(`Training cycle ${cycleId} completed with status: ${status}`);
    } catch (error) {
      console.error('Error completing training cycle:', error);
      throw error;
    }
  }

  // Handle redo operation with cycle prevention
  async handleRedo(
    failedCycleId: string,
    newPhase: string,
    newMetadata: any = {}
  ): Promise<{ cycleId: string; canProceed: boolean; reason?: string }> {
    try {
      // Get failed cycle
      const failedCycle = await this.getCycle(failedCycleId);
      if (!failedCycle) {
        return {
          cycleId: '',
          canProceed: false,
          reason: 'Failed cycle not found'
        };
      }

      // Check if cycle is eligible for redo
      if (failedCycle.retryCount >= failedCycle.maxRetries) {
        return {
          cycleId: '',
          canProceed: false,
          reason: `Maximum retries (${failedCycle.maxRetries}) exceeded for cycle ${failedCycleId}`
        };
      }

      // Check redo depth
      const redoDepth = await this.calculateRedoDepth(failedCycleId);
      if (redoDepth >= this.config.maxRedoDepth) {
        return {
          cycleId: '',
          canProceed: false,
          reason: `Maximum redo depth (${this.config.maxRedoDepth}) exceeded`
        };
      }

      // Check for cycle in redo chain
      const redoChain = await this.getRedoChain(failedCycleId);
      if (this.detectCycleInRedoChain(redoChain)) {
        return {
          cycleId: '',
          canProceed: false,
          reason: 'Cycle detected in redo chain. Cannot proceed with redo.'
        };
      }

      // Start new cycle as redo
      return await this.startTrainingCycle(
        newPhase,
        newMetadata,
        true, // isRedo
        failedCycleId // parentCycleId
      );
    } catch (error) {
      console.error('Error handling redo:', error);
      throw error;
    }
  }

  // Detect cycle in redo chain
  private detectCycleInRedoChain(redoChain: string[]): boolean {
    const seen = new Set<string>();
    for (const cycleId of redoChain) {
      if (seen.has(cycleId)) {
        return true; // Cycle detected
      }
      seen.add(cycleId);
    }
    return false;
  }

  // Get redo chain for a cycle
  private async getRedoChain(cycleId: string): Promise<string[]> {
    const chain: string[] = [];
    let currentCycleId = cycleId;
    
    while (currentCycleId) {
      chain.push(currentCycleId);
      const cycle = await this.getCycle(currentCycleId);
      if (cycle && cycle.parentCycleId) {
        currentCycleId = cycle.parentCycleId;
      } else {
        break;
      }
    }
    
    return chain;
  }

  // Calculate redo depth
  private async calculateRedoDepth(cycleId: string): Promise<number> {
    const redoChain = await this.getRedoChain(cycleId);
    return redoChain.length - 1; // Subtract 1 for the original cycle
  }

  // Calculate similarity between metadata objects
  private calculateSimilarity(metadata1: any, metadata2: any): number {
    try {
      const keys1 = Object.keys(metadata1);
      const keys2 = Object.keys(metadata2);
      const commonKeys = keys1.filter(key => keys2.includes(key));
      
      if (commonKeys.length === 0) return 0;
      
      let similarity = 0;
      for (const key of commonKeys) {
        if (metadata1[key] === metadata2[key]) {
          similarity += 1;
        } else if (typeof metadata1[key] === 'number' && typeof metadata2[key] === 'number') {
          // For numeric values, calculate relative similarity
          const max = Math.max(metadata1[key], metadata2[key]);
          const min = Math.min(metadata1[key], metadata2[key]);
          similarity += min / max;
        }
      }
      
      return similarity / commonKeys.length;
    } catch (error) {
      console.error('Error calculating similarity:', error);
      return 0;
    }
  }

  // Count consecutive failures
  private countConsecutiveFailures(cycles: TrainingCycle[]): number {
    let count = 0;
    for (let i = cycles.length - 1; i >= 0; i--) {
      if (cycles[i].status === 'failed') {
        count++;
      } else {
        break;
      }
    }
    return count;
  }

  // Get recent cycles
  private async getRecentCycles(timeWindow: number): Promise<TrainingCycle[]> {
    const cutoffTime = new Date(Date.now() - timeWindow);
    return this.cycleHistory.filter(cycle => cycle.startTime >= cutoffTime);
  }

  // Set cycle timeout
  private setCycleTimeout(cycleId: string): void {
    setTimeout(async () => {
      const cycle = this.activeCycles.get(cycleId);
      if (cycle && cycle.status === 'running') {
        console.warn(`Cycle ${cycleId} timed out after ${this.config.cycleTimeout}ms`);
        await this.completeTrainingCycle(cycleId, 'failed', {
          timeout: true,
          timeoutDuration: this.config.cycleTimeout
        });
      }
    }, this.config.cycleTimeout);
  }

  // Clean up stuck cycles
  private async cleanupStuckCycles(): Promise<void> {
    try {
      const stuckCycles = Array.from(this.activeCycles.values())
        .filter(cycle => {
          const age = Date.now() - cycle.startTime.getTime();
          return age > this.config.cycleTimeout;
        });

      for (const cycle of stuckCycles) {
        console.warn(`Cleaning up stuck cycle: ${cycle.cycleId}`);
        await this.completeTrainingCycle(cycle.cycleId, 'failed', {
          cleanup: true,
          stuckDuration: Date.now() - cycle.startTime.getTime()
        });
      }
    } catch (error) {
      console.error('Error cleaning up stuck cycles:', error);
    }
  }

  // Load cycle history
  private async loadCycleHistory(): Promise<void> {
    try {
      // This would load from database in a real implementation
      console.log('Cycle history loaded');
    } catch (error) {
      console.error('Error loading cycle history:', error);
    }
  }

  // Save cycle to database
  private async saveCycle(cycle: TrainingCycle): Promise<void> {
    try {
      // This would save to database in a real implementation
      console.log(`Cycle ${cycle.cycleId} saved`);
    } catch (error) {
      console.error('Error saving cycle:', error);
    }
  }

  // Get cycle by ID
  private async getCycle(cycleId: string): Promise<TrainingCycle | null> {
    // Check active cycles first
    const activeCycle = this.activeCycles.get(cycleId);
    if (activeCycle) return activeCycle;
    
    // Check history
    return this.cycleHistory.find(cycle => cycle.cycleId === cycleId) || null;
  }

  // Generate unique cycle ID
  private generateCycleId(): string {
    return `cycle_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get cycle status
  getCycleStatus(cycleId: string): TrainingCycle | null {
    return this.activeCycles.get(cycleId) || null;
  }

  // Get all active cycles
  getActiveCycles(): TrainingCycle[] {
    return Array.from(this.activeCycles.values());
  }

  // Get cycle history
  getCycleHistory(): TrainingCycle[] {
    return [...this.cycleHistory];
  }

  // Update configuration
  updateConfig(newConfig: Partial<CycleDetectionConfig>): void {
    this.config = { ...this.config, ...newConfig };
    console.log('Cycle detection configuration updated');
  }

  // Get configuration
  getConfig(): CycleDetectionConfig {
    return { ...this.config };
  }
}

// Export singleton instance
export const cycleDetectionService = new CycleDetectionService();
export default CycleDetectionService;








