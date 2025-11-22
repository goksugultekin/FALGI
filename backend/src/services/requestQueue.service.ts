import { EventEmitter } from 'events';

interface QueuedRequest {
  id: string;
  type: 'tarot' | 'horoscope' | 'numerology' | 'ai_chat';
  data: any;
  userId: string;
  timestamp: Date;
  resolve: (value: any) => void;
  reject: (error: any) => void;
}

interface BatchConfig {
  maxBatchSize: number;
  maxWaitTime: number; // milliseconds
  batchTypes: string[];
}

class RequestQueueService extends EventEmitter {
  private queue: QueuedRequest[] = [];
  private batchConfig: BatchConfig;
  private processingTimer: NodeJS.Timeout | null = null;
  private isProcessing = false;

  constructor(config: BatchConfig) {
    super();
    this.batchConfig = config;
    this.startProcessingLoop();
  }

  // Add request to queue
  async addRequest(
    type: QueuedRequest['type'],
    data: any,
    userId: string
  ): Promise<any> {
    return new Promise((resolve, reject) => {
      const request: QueuedRequest = {
        id: this.generateRequestId(),
        type,
        data,
        userId,
        timestamp: new Date(),
        resolve,
        reject,
      };

      this.queue.push(request);
      this.emit('requestAdded', request);

      // Check if we should process immediately
      if (this.shouldProcessBatch()) {
        this.processBatch();
      }
    });
  }

  // Check if batch should be processed
  private shouldProcessBatch(): boolean {
    const now = new Date();
    const oldestRequest = this.queue[0];
    
    if (!oldestRequest) return false;

    // Process if max batch size reached
    if (this.queue.length >= this.batchConfig.maxBatchSize) {
      return true;
    }

    // Process if max wait time exceeded
    const timeSinceOldest = now.getTime() - oldestRequest.timestamp.getTime();
    if (timeSinceOldest >= this.batchConfig.maxWaitTime) {
      return true;
    }

    return false;
  }

  // Process batch of requests
  private async processBatch(): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) return;

    this.isProcessing = true;
    this.clearProcessingTimer();

    try {
      const batch = this.queue.splice(0, this.batchConfig.maxBatchSize);
      this.emit('batchProcessing', { size: batch.length });

      // Group requests by type for more efficient processing
      const groupedRequests = this.groupRequestsByType(batch);
      
      // Process each group
      for (const [type, requests] of Object.entries(groupedRequests)) {
        await this.processRequestGroup(type as QueuedRequest['type'], requests);
      }

      this.emit('batchProcessed', { processed: batch.length });
    } catch (error) {
      this.emit('batchError', error);
      console.error('Batch processing error:', error);
    } finally {
      this.isProcessing = false;
      
      // Schedule next processing if queue has more items
      if (this.queue.length > 0) {
        this.scheduleNextProcessing();
      }
    }
  }

  // Group requests by type
  private groupRequestsByType(requests: QueuedRequest[]): Record<string, QueuedRequest[]> {
    return requests.reduce((groups, request) => {
      if (!groups[request.type]) {
        groups[request.type] = [];
      }
      groups[request.type].push(request);
      return groups;
    }, {} as Record<string, QueuedRequest[]>);
  }

  // Process a group of requests of the same type
  private async processRequestGroup(type: QueuedRequest['type'], requests: QueuedRequest[]): Promise<void> {
    try {
      // Create batch prompt for GPT
      const batchPrompt = this.createBatchPrompt(type, requests);
      
      // Send to GPT service
      const batchResponse = await this.sendBatchToGPT(batchPrompt, type);
      
      // Distribute responses back to individual requests
      this.distributeResponses(requests, batchResponse);
    } catch (error) {
      // Handle individual request failures
      requests.forEach(request => {
        request.reject(new Error(`Batch processing failed: ${(error as Error).message}`));
      });
    }
  }

  // Create optimized batch prompt for GPT
  private createBatchPrompt(type: QueuedRequest['type'], requests: QueuedRequest[]): string {
    const systemPrompt = this.getSystemPrompt(type);
    const batchData = requests.map((req, index) => ({
      id: req.id,
      userId: req.userId,
      data: req.data,
      index
    }));

    return `${systemPrompt}

BATCH PROCESSING REQUEST:
Please process the following ${requests.length} requests in a single response. Each request should be answered individually but efficiently.

Requests:
${JSON.stringify(batchData, null, 2)}

Please respond with a JSON array where each element corresponds to the request at the same index.`;
  }

  // Get system prompt based on type
  private getSystemPrompt(type: QueuedRequest['type']): string {
    const prompts = {
      tarot: `You are a wise tarot reader. Provide detailed, personalized tarot interpretations. Each response should include card meanings, positions, and practical guidance.`,
      horoscope: `You are an expert astrologer. Create personalized horoscopes with career, love, health, finance, and general guidance. Include lucky numbers and colors.`,
      numerology: `You are a numerology expert. Provide detailed life path number interpretations with personality traits, life purpose, challenges, and opportunities.`,
      ai_chat: `You are a spiritual advisor and fortune teller. Provide wise, empathetic guidance and insights for life's questions and challenges.`
    };
    
    return prompts[type] || prompts.ai_chat;
  }

  // Send batch to GPT service
  private async sendBatchToGPT(prompt: string, type: QueuedRequest['type']): Promise<any> {
    // This will be implemented in the AI service
    const { aiService } = await import('./ai.service');
    return await aiService.processBatchRequest(prompt, type);
  }

  // Distribute responses back to individual requests
  private distributeResponses(requests: QueuedRequest[], batchResponse: any[]): void {
    requests.forEach((request, index) => {
      try {
        const response = batchResponse[index];
        if (response) {
          request.resolve(response);
        } else {
          request.reject(new Error('No response received for this request'));
        }
      } catch (error) {
        request.reject(error);
      }
    });
  }

  // Start processing loop
  private startProcessingLoop(): void {
    this.scheduleNextProcessing();
  }

  // Schedule next processing
  private scheduleNextProcessing(): void {
    if (this.processingTimer) {
      clearTimeout(this.processingTimer);
    }

    this.processingTimer = setTimeout(() => {
      if (this.queue.length > 0) {
        this.processBatch();
      }
    }, this.batchConfig.maxWaitTime);
  }

  // Clear processing timer
  private clearProcessingTimer(): void {
    if (this.processingTimer) {
      clearTimeout(this.processingTimer);
      this.processingTimer = null;
    }
  }

  // Generate unique request ID
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get queue statistics
  getQueueStats(): {
    queueLength: number;
    isProcessing: boolean;
    oldestRequestAge: number;
  } {
    const now = new Date();
    const oldestRequest = this.queue[0];
    
    return {
      queueLength: this.queue.length,
      isProcessing: this.isProcessing,
      oldestRequestAge: oldestRequest 
        ? now.getTime() - oldestRequest.timestamp.getTime()
        : 0
    };
  }

  // Clear queue (for testing or emergency)
  clearQueue(): void {
    this.queue.forEach(request => {
      request.reject(new Error('Queue cleared'));
    });
    this.queue = [];
  }
}

// Export configured instances for different request types
export const tarotQueue = new RequestQueueService({
  maxBatchSize: 10,
  maxWaitTime: 5000, // 5 seconds
  batchTypes: ['tarot']
});

export const horoscopeQueue = new RequestQueueService({
  maxBatchSize: 15,
  maxWaitTime: 3000, // 3 seconds
  batchTypes: ['horoscope']
});

export const numerologyQueue = new RequestQueueService({
  maxBatchSize: 8,
  maxWaitTime: 4000, // 4 seconds
  batchTypes: ['numerology']
});

export const aiChatQueue = new RequestQueueService({
  maxBatchSize: 20,
  maxWaitTime: 2000, // 2 seconds
  batchTypes: ['ai_chat']
});

export default RequestQueueService;
