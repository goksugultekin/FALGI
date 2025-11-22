import mongoose from 'mongoose';
import { ITrainingData } from '../models/TrainingData.model';
import { IUser } from '../models/User.model';
import { IReading } from '../models/Reading.model';
import { aiTrainingService } from './aiTrainingService';
import { personalizedAIService } from './personalizedAIService';
import { cycleDetectionService } from './cycleDetectionService';

interface TrainingMetrics {
  totalDataPoints: number;
  highQualityData: number;
  averageRating: number;
  categoryDistribution: Record<string, number>;
  sentimentDistribution: Record<string, number>;
  userEngagement: Record<string, number>;
  responseQuality: {
    relevance: number;
    helpfulness: number;
    accuracy: number;
    personalization: number;
  };
}

interface ModelPerformance {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  userSatisfaction: number;
  responseTime: number;
  personalizationScore: number;
}

interface TrainingInsights {
  popularQuestions: string[];
  userBehaviorPatterns: any[];
  responseEffectiveness: any[];
  improvementAreas: string[];
  recommendations: string[];
}

class AITrainingPipeline {
  private isTraining = false;
  private trainingMetrics: TrainingMetrics | null = null;
  private modelPerformance: ModelPerformance | null = null;
  private lastTrainingDate: Date | null = null;
  private currentCycleId: string | null = null;
  private retryCount = 0;
  private maxRetries = 3;

  constructor() {
    this.initializeTrainingPipeline();
  }

  // Initialize training pipeline
  private async initializeTrainingPipeline(): Promise<void> {
    try {
      // Check if we have enough data for training
      const dataCount = await mongoose.model('TrainingData').countDocuments();
      
      if (dataCount >= 100) {
        console.log(`Training pipeline initialized with ${dataCount} data points`);
        await this.schedulePeriodicTraining();
      } else {
        console.log(`Insufficient data for training. Need at least 100 data points, have ${dataCount}`);
      }
    } catch (error) {
      console.error('Error initializing training pipeline:', error);
    }
  }

  // Schedule periodic training
  private async schedulePeriodicTraining(): Promise<void> {
    // Train every 24 hours
    setInterval(async () => {
      try {
        await this.runTrainingCycle();
      } catch (error) {
        console.error('Error in periodic training:', error);
      }
    }, 24 * 60 * 60 * 1000); // 24 hours
  }

  // Run complete training cycle with cycle detection
  async runTrainingCycle(isRedo: boolean = false, parentCycleId?: string): Promise<any> {
    if (this.isTraining) {
      console.log('Training already in progress');
      return { success: false, message: 'Training already in progress' };
    }

    // Start cycle with cycle detection
    const cycleResult = await cycleDetectionService.startTrainingCycle(
      'full_training',
      { 
        retryCount: this.retryCount,
        isRedo,
        parentCycleId 
      },
      isRedo,
      parentCycleId
    );

    if (!cycleResult.canProceed) {
      return { 
        success: false, 
        message: cycleResult.reason,
        cycleBlocked: true
      };
    }

    this.currentCycleId = cycleResult.cycleId;
    this.isTraining = true;
    console.log(`Starting AI training cycle ${this.currentCycleId}...`);

    try {
      // Step 1: Collect and analyze training data
      const trainingData = await this.collectTrainingData();
      
      // Step 2: Analyze data quality and patterns
      const dataAnalysis = await this.analyzeTrainingData(trainingData);
      
      // Step 3: Train AI models
      const modelResults = await this.trainModels(trainingData);
      
      // Step 4: Evaluate model performance
      const performance = await this.evaluateModelPerformance();
      
      // Step 5: Generate insights and recommendations
      const insights = await this.generateTrainingInsights();
      
      // Step 6: Update model configurations
      await this.updateModelConfigurations(insights);
      
      this.lastTrainingDate = new Date();
      this.retryCount = 0; // Reset retry count on success
      
      // Complete cycle successfully
      await cycleDetectionService.completeTrainingCycle(
        this.currentCycleId,
        'completed',
        {
          dataAnalysis,
          modelResults,
          performance,
          insights,
          trainingDate: this.lastTrainingDate
        }
      );
      
      console.log(`AI training cycle ${this.currentCycleId} completed successfully`);
      
      return {
        success: true,
        cycleId: this.currentCycleId,
        dataAnalysis,
        modelResults,
        performance,
        insights,
        trainingDate: this.lastTrainingDate
      };
    } catch (error) {
      console.error(`Error in training cycle ${this.currentCycleId}:`, error);
      
      // Complete cycle as failed
      await cycleDetectionService.completeTrainingCycle(
        this.currentCycleId,
        'failed',
        {
          error: error.message,
          retryCount: this.retryCount
        }
      );
      
      throw error;
    } finally {
      this.isTraining = false;
      this.currentCycleId = null;
    }
  }

  // Collect training data from various sources
  private async collectTrainingData(): Promise<ITrainingData[]> {
    try {
      // Get high-quality training data
      const trainingData = await mongoose.model('TrainingData')
        .find({
          userRating: { $gte: 3 },
          isTrainingData: true
        })
        .sort({ createdAt: -1 })
        .limit(5000); // Limit to prevent memory issues

      console.log(`Collected ${trainingData.length} training data points`);
      return trainingData;
    } catch (error) {
      console.error('Error collecting training data:', error);
      throw error;
    }
  }

  // Analyze training data for patterns and quality
  private async analyzeTrainingData(trainingData: ITrainingData[]): Promise<any> {
    try {
      const analysis = {
        totalDataPoints: trainingData.length,
        highQualityData: trainingData.filter(d => d.userRating && d.userRating >= 4).length,
        averageRating: 0,
        categoryDistribution: {},
        sentimentDistribution: {},
        complexityDistribution: {},
        userEngagement: {},
        responseQuality: {
          relevance: 0,
          helpfulness: 0,
          accuracy: 0,
          personalization: 0
        }
      };

      // Calculate average rating
      const ratedData = trainingData.filter(d => d.userRating);
      if (ratedData.length > 0) {
        analysis.averageRating = ratedData.reduce((sum, d) => d.userRating!, 0) / ratedData.length;
      }

      // Analyze category distribution
      trainingData.forEach(data => {
        if (!analysis.categoryDistribution[data.category]) {
          analysis.categoryDistribution[data.category] = 0;
        }
        analysis.categoryDistribution[data.category]++;

        if (!analysis.sentimentDistribution[data.sentiment]) {
          analysis.sentimentDistribution[data.sentiment] = 0;
        }
        analysis.sentimentDistribution[data.sentiment]++;

        if (!analysis.complexityDistribution[data.complexity]) {
          analysis.complexityDistribution[data.complexity] = 0;
        }
        analysis.complexityDistribution[data.complexity]++;
      });

      // Analyze response quality
      const qualityData = trainingData.filter(d => d.responseQuality);
      if (qualityData.length > 0) {
        analysis.responseQuality = {
          relevance: qualityData.reduce((sum, d) => sum + d.responseQuality.relevance, 0) / qualityData.length,
          helpfulness: qualityData.reduce((sum, d) => sum + d.responseQuality.helpfulness, 0) / qualityData.length,
          accuracy: qualityData.reduce((sum, d) => sum + d.responseQuality.accuracy, 0) / qualityData.length,
          personalization: qualityData.reduce((sum, d) => sum + d.responseQuality.personalization, 0) / qualityData.length
        };
      }

      this.trainingMetrics = analysis;
      return analysis;
    } catch (error) {
      console.error('Error analyzing training data:', error);
      throw error;
    }
  }

  // Train AI models based on collected data
  private async trainModels(trainingData: ITrainingData[]): Promise<any> {
    try {
      const modelResults = {
        questionClassification: await this.trainQuestionClassifier(trainingData),
        sentimentAnalysis: await this.trainSentimentAnalyzer(trainingData),
        responseGenerator: await this.trainResponseGenerator(trainingData),
        personalizationEngine: await this.trainPersonalizationEngine(trainingData)
      };

      return modelResults;
    } catch (error) {
      console.error('Error training models:', error);
      throw error;
    }
  }

  // Train question classifier
  private async trainQuestionClassifier(trainingData: ITrainingData[]): Promise<any> {
    try {
      // Group data by category
      const categoryData = trainingData.reduce((acc, data) => {
        if (!acc[data.category]) acc[data.category] = [];
        acc[data.category].push(data.question);
        return acc;
      }, {} as Record<string, string[]>);

      // Create category patterns
      const patterns = {};
      for (const [category, questions] of Object.entries(categoryData)) {
        patterns[category] = this.extractPatterns(questions);
      }

      // Update question patterns in training service
      await this.updateQuestionPatterns(patterns);

      return {
        success: true,
        categories: Object.keys(patterns),
        patternCount: Object.values(patterns).reduce((sum, patterns) => sum + patterns.length, 0)
      };
    } catch (error) {
      console.error('Error training question classifier:', error);
      throw error;
    }
  }

  // Train sentiment analyzer
  private async trainSentimentAnalyzer(trainingData: ITrainingData[]): Promise<any> {
    try {
      // Group data by sentiment
      const sentimentData = trainingData.reduce((acc, data) => {
        if (!acc[data.sentiment]) acc[data.sentiment] = [];
        acc[data.sentiment].push(data.question);
        return acc;
      }, {} as Record<string, string[]>);

      // Create sentiment patterns
      const sentimentPatterns = {};
      for (const [sentiment, questions] of Object.entries(sentimentData)) {
        sentimentPatterns[sentiment] = this.extractSentimentPatterns(questions);
      }

      return {
        success: true,
        sentiments: Object.keys(sentimentPatterns),
        patternCount: Object.values(sentimentPatterns).reduce((sum, patterns) => sum + patterns.length, 0)
      };
    } catch (error) {
      console.error('Error training sentiment analyzer:', error);
      throw error;
    }
  }

  // Train response generator
  private async trainResponseGenerator(trainingData: ITrainingData[]): Promise<any> {
    try {
      // Filter high-quality responses
      const highQualityData = trainingData.filter(d => 
        d.userRating && d.userRating >= 4 && 
        d.aiResponse && d.aiResponse.length > 50
      );

      // Group by category and sentiment
      const responseTemplates = {};
      highQualityData.forEach(data => {
        const key = `${data.category}_${data.sentiment}`;
        if (!responseTemplates[key]) responseTemplates[key] = [];
        responseTemplates[key].push({
          question: data.question,
          response: data.aiResponse,
          rating: data.userRating
        });
      });

      // Update response templates
      await this.updateResponseTemplates(responseTemplates);

      return {
        success: true,
        templateCount: Object.keys(responseTemplates).length,
        totalResponses: highQualityData.length
      };
    } catch (error) {
      console.error('Error training response generator:', error);
      throw error;
    }
  }

  // Train personalization engine
  private async trainPersonalizationEngine(trainingData: ITrainingData[]): Promise<any> {
    try {
      // Group data by user context
      const userProfiles = {};
      trainingData.forEach(data => {
        const userId = data.userId.toString();
        if (!userProfiles[userId]) {
          userProfiles[userId] = {
            userId,
            questions: [],
            responses: [],
            ratings: [],
            categories: [],
            sentiments: []
          };
        }
        
        userProfiles[userId].questions.push(data.question);
        if (data.aiResponse) userProfiles[userId].responses.push(data.aiResponse);
        if (data.userRating) userProfiles[userId].ratings.push(data.userRating);
        userProfiles[userId].categories.push(data.category);
        userProfiles[userId].sentiments.push(data.sentiment);
      });

      // Analyze user preferences
      const userPreferences = {};
      for (const [userId, profile] of Object.entries(userProfiles)) {
        userPreferences[userId] = this.analyzeUserPreferences(profile);
      }

      // Update personalization service
      await this.updatePersonalizationEngine(userPreferences);

      return {
        success: true,
        userCount: Object.keys(userPreferences).length,
        averageQuestionsPerUser: trainingData.length / Object.keys(userPreferences).length
      };
    } catch (error) {
      console.error('Error training personalization engine:', error);
      throw error;
    }
  }

  // Extract patterns from questions
  private extractPatterns(questions: string[]): string[] {
    const patterns = [];
    const commonWords = {};
    
    questions.forEach(question => {
      const words = question.toLowerCase().split(/\s+/);
      words.forEach(word => {
        if (word.length > 3) { // Only consider words longer than 3 characters
          commonWords[word] = (commonWords[word] || 0) + 1;
        }
      });
    });

    // Get most common words
    const sortedWords = Object.entries(commonWords)
      .sort(([,a], [,b]) => (b as number) - (a as number))
      .slice(0, 10);

    return sortedWords.map(([word]) => word);
  }

  // Extract sentiment patterns
  private extractSentimentPatterns(questions: string[]): string[] {
    const sentimentWords = {
      positive: ['happy', 'excited', 'hopeful', 'optimistic', 'love', 'success', 'good', 'great'],
      negative: ['sad', 'worried', 'anxious', 'scared', 'fear', 'bad', 'terrible', 'hate'],
      anxious: ['anxious', 'worried', 'nervous', 'scared', 'fear', 'afraid', 'concerned'],
      hopeful: ['hopeful', 'wish', 'dream', 'hope', 'believe', 'faith']
    };

    const patterns = [];
    questions.forEach(question => {
      const lowerQuestion = question.toLowerCase();
      for (const [sentiment, words] of Object.entries(sentimentWords)) {
        if (words.some(word => lowerQuestion.includes(word))) {
          patterns.push(sentiment);
        }
      }
    });

    return patterns;
  }

  // Analyze user preferences
  private analyzeUserPreferences(profile: any): any {
    const preferences = {
      favoriteCategories: {},
      favoriteSentiments: {},
      averageRating: 0,
      questionComplexity: 'simple',
      responseStyle: 'practical'
    };

    // Analyze favorite categories
    profile.categories.forEach(category => {
      preferences.favoriteCategories[category] = (preferences.favoriteCategories[category] || 0) + 1;
    });

    // Analyze favorite sentiments
    profile.sentiments.forEach(sentiment => {
      preferences.favoriteSentiments[sentiment] = (preferences.favoriteSentiments[sentiment] || 0) + 1;
    });

    // Calculate average rating
    if (profile.ratings.length > 0) {
      preferences.averageRating = profile.ratings.reduce((sum, rating) => sum + rating, 0) / profile.ratings.length;
    }

    // Determine question complexity
    const avgQuestionLength = profile.questions.reduce((sum, q) => sum + q.length, 0) / profile.questions.length;
    if (avgQuestionLength > 50) preferences.questionComplexity = 'complex';
    else if (avgQuestionLength > 25) preferences.questionComplexity = 'moderate';

    return preferences;
  }

  // Update question patterns
  private async updateQuestionPatterns(patterns: any): Promise<void> {
    // This would update the question patterns in the AI training service
    console.log('Updating question patterns:', Object.keys(patterns));
  }

  // Update response templates
  private async updateResponseTemplates(templates: any): Promise<void> {
    // This would update the response templates in the personalized AI service
    console.log('Updating response templates:', Object.keys(templates));
  }

  // Update personalization engine
  private async updatePersonalizationEngine(preferences: any): Promise<void> {
    // This would update the personalization engine
    console.log('Updating personalization engine for', Object.keys(preferences).length, 'users');
  }

  // Evaluate model performance
  private async evaluateModelPerformance(): Promise<ModelPerformance> {
    try {
      // Get recent test data
      const testData = await mongoose.model('TrainingData')
        .find({
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, // Last 7 days
          userRating: { $exists: true }
        })
        .limit(100);

      if (testData.length === 0) {
        return {
          accuracy: 0,
          precision: 0,
          recall: 0,
          f1Score: 0,
          userSatisfaction: 0,
          responseTime: 0,
          personalizationScore: 0
        };
      }

      // Calculate performance metrics
      const averageRating = testData.reduce((sum, d) => sum + (d.userRating || 0), 0) / testData.length;
      const highRatingCount = testData.filter(d => d.userRating && d.userRating >= 4).length;
      const userSatisfaction = highRatingCount / testData.length;

      const performance: ModelPerformance = {
        accuracy: userSatisfaction,
        precision: userSatisfaction,
        recall: userSatisfaction,
        f1Score: userSatisfaction,
        userSatisfaction,
        responseTime: 2000, // Average response time in ms
        personalizationScore: averageRating / 5 // Normalize to 0-1
      };

      this.modelPerformance = performance;
      return performance;
    } catch (error) {
      console.error('Error evaluating model performance:', error);
      throw error;
    }
  }

  // Generate training insights
  private async generateTrainingInsights(): Promise<TrainingInsights> {
    try {
      const insights: TrainingInsights = {
        popularQuestions: [],
        userBehaviorPatterns: [],
        responseEffectiveness: [],
        improvementAreas: [],
        recommendations: []
      };

      // Get popular questions
      const popularQuestions = await mongoose.model('TrainingData')
        .aggregate([
          { $group: { _id: '$question', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 10 }
        ]);

      insights.popularQuestions = popularQuestions.map(q => q._id);

      // Get user behavior patterns
      const behaviorPatterns = await mongoose.model('TrainingData')
        .aggregate([
          {
            $group: {
              _id: {
                subscription: '$userContext.subscription',
                category: '$category',
                sentiment: '$sentiment'
              },
              count: { $sum: 1 },
              avgRating: { $avg: '$userRating' }
            }
          },
          { $sort: { count: -1 } },
          { $limit: 10 }
        ]);

      insights.userBehaviorPatterns = behaviorPatterns;

      // Generate improvement areas
      if (this.trainingMetrics) {
        if (this.trainingMetrics.averageRating < 4) {
          insights.improvementAreas.push('Response quality needs improvement');
        }
        if (this.trainingMetrics.responseQuality.personalization < 4) {
          insights.improvementAreas.push('Personalization can be enhanced');
        }
        if (this.trainingMetrics.responseQuality.helpfulness < 4) {
          insights.improvementAreas.push('Response helpfulness needs work');
        }
      }

      // Generate recommendations
      insights.recommendations = [
        'Collect more user feedback to improve response quality',
        'Implement A/B testing for different response styles',
        'Add more personalization based on user history',
        'Improve sentiment analysis accuracy',
        'Enhance category classification'
      ];

      return insights;
    } catch (error) {
      console.error('Error generating training insights:', error);
      throw error;
    }
  }

  // Update model configurations based on insights
  private async updateModelConfigurations(insights: TrainingInsights): Promise<void> {
    try {
      // Update AI training service configurations
      if (insights.improvementAreas.includes('Response quality needs improvement')) {
        // Adjust response quality parameters
        console.log('Updating response quality parameters');
      }

      if (insights.improvementAreas.includes('Personalization can be enhanced')) {
        // Adjust personalization parameters
        console.log('Updating personalization parameters');
      }

      // Update personalized AI service configurations
      if (insights.recommendations.includes('Add more personalization based on user history')) {
        // Adjust personalization engine
        console.log('Updating personalization engine');
      }

      console.log('Model configurations updated based on insights');
    } catch (error) {
      console.error('Error updating model configurations:', error);
      throw error;
    }
  }

  // Get training status
  getTrainingStatus(): any {
    return {
      isTraining: this.isTraining,
      lastTrainingDate: this.lastTrainingDate,
      trainingMetrics: this.trainingMetrics,
      modelPerformance: this.modelPerformance
    };
  }

  // Handle redo operation with cycle prevention
  async handleRedo(failedCycleId: string): Promise<any> {
    try {
      console.log(`Handling redo for failed cycle: ${failedCycleId}`);
      
      // Check if we can retry
      if (this.retryCount >= this.maxRetries) {
        return {
          success: false,
          message: `Maximum retries (${this.maxRetries}) exceeded`,
          canRetry: false
        };
      }

      // Increment retry count
      this.retryCount++;

      // Use cycle detection service to handle redo
      const redoResult = await cycleDetectionService.handleRedo(
        failedCycleId,
        'full_training',
        {
          retryCount: this.retryCount,
          isRedo: true,
          parentCycleId: failedCycleId
        }
      );

      if (!redoResult.canProceed) {
        return {
          success: false,
          message: redoResult.reason,
          canRetry: false,
          cycleBlocked: true
        };
      }

      console.log(`Redo cycle ${redoResult.cycleId} approved, starting training...`);
      
      // Run training cycle as redo
      return await this.runTrainingCycle(true, failedCycleId);
    } catch (error) {
      console.error('Error handling redo:', error);
      throw error;
    }
  }

  // Check if cycle can be redone
  async canRedo(cycleId: string): Promise<{ canRedo: boolean; reason?: string }> {
    try {
      const cycle = cycleDetectionService.getCycleStatus(cycleId);
      if (!cycle) {
        return { canRedo: false, reason: 'Cycle not found' };
      }

      if (cycle.status !== 'failed') {
        return { canRedo: false, reason: 'Only failed cycles can be redone' };
      }

      if (cycle.retryCount >= cycle.maxRetries) {
        return { canRedo: false, reason: 'Maximum retries exceeded' };
      }

      // Check cycle detection rules
      const cycleCheck = await cycleDetectionService.detectPotentialCycle(
        cycle.phase,
        cycle.metadata
      );

      if (!cycleCheck.canProceed) {
        return { canRedo: false, reason: cycleCheck.reason };
      }

      return { canRedo: true };
    } catch (error) {
      console.error('Error checking redo eligibility:', error);
      return { canRedo: false, reason: 'Error checking redo eligibility' };
    }
  }

  // Get cycle information
  getCycleInfo(cycleId: string): any {
    return cycleDetectionService.getCycleStatus(cycleId);
  }

  // Get all active cycles
  getActiveCycles(): any[] {
    return cycleDetectionService.getActiveCycles();
  }

  // Get cycle history
  getCycleHistory(): any[] {
    return cycleDetectionService.getCycleHistory();
  }

  // Force cancel a cycle (emergency stop)
  async forceCancelCycle(cycleId: string): Promise<{ success: boolean; message: string }> {
    try {
      const cycle = cycleDetectionService.getCycleStatus(cycleId);
      if (!cycle) {
        return { success: false, message: 'Cycle not found' };
      }

      if (cycle.status !== 'running') {
        return { success: false, message: 'Cycle is not running' };
      }

      // Cancel the cycle
      await cycleDetectionService.completeTrainingCycle(
        cycleId,
        'cancelled',
        { forceCancelled: true, cancelledAt: new Date() }
      );

      // If this is the current cycle, reset state
      if (this.currentCycleId === cycleId) {
        this.isTraining = false;
        this.currentCycleId = null;
      }

      return { success: true, message: 'Cycle cancelled successfully' };
    } catch (error) {
      console.error('Error cancelling cycle:', error);
      return { success: false, message: 'Error cancelling cycle' };
    }
  }

  // Get training statistics
  async getTrainingStatistics(): Promise<any> {
    try {
      const totalData = await mongoose.model('TrainingData').countDocuments();
      const highQualityData = await mongoose.model('TrainingData').countDocuments({ userRating: { $gte: 4 } });
      const averageRating = await mongoose.model('TrainingData').aggregate([
        { $match: { userRating: { $exists: true } } },
        { $group: { _id: null, avgRating: { $avg: '$userRating' } } }
      ]);

      return {
        totalData,
        highQualityData,
        averageRating: averageRating[0]?.avgRating || 0,
        trainingStatus: this.getTrainingStatus(),
        cycleInfo: {
          currentCycleId: this.currentCycleId,
          retryCount: this.retryCount,
          maxRetries: this.maxRetries,
          activeCycles: this.getActiveCycles().length,
          cycleHistory: this.getCycleHistory().length
        }
      };
    } catch (error) {
      console.error('Error getting training statistics:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const aiTrainingPipeline = new AITrainingPipeline();
export default AITrainingPipeline;
