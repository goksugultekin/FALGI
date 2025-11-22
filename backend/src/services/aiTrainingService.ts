import mongoose, { Document, Schema } from 'mongoose';
import { IUser } from '../models/User.model';
import { IReading } from '../models/Reading.model';

// Training data collection interfaces
interface ITrainingData extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  question: string;
  questionType: 'tarot' | 'horoscope' | 'magic8ball' | 'ai_chat' | 'general';
  category: 'love' | 'career' | 'health' | 'finance' | 'relationships' | 'spiritual' | 'general';
  sentiment: 'positive' | 'negative' | 'neutral' | 'anxious' | 'hopeful';
  complexity: 'simple' | 'moderate' | 'complex';
  userContext: {
    zodiacSign?: string;
    age?: number;
    subscription: string;
    totalReadings: number;
    readingStreak: number;
  };
  aiResponse?: string;
  userRating?: number;
  userFeedback?: string;
  metadata: {
    timestamp: Date;
    sessionId: string;
    deviceType: string;
    language: string;
    [key: string]: any;
  };
  createdAt: Date;
}

interface TrainingData {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  question: string;
  questionType: 'tarot' | 'horoscope' | 'magic8ball' | 'ai_chat' | 'general';
  category: 'love' | 'career' | 'health' | 'finance' | 'relationships' | 'spiritual' | 'general';
  sentiment: 'positive' | 'negative' | 'neutral' | 'anxious' | 'hopeful';
  complexity: 'simple' | 'moderate' | 'complex';
  userContext: {
    zodiacSign?: string;
    age?: number;
    subscription: string;
    totalReadings: number;
    readingStreak: number;
  };
  aiResponse?: string;
  userRating?: number;
  userFeedback?: string;
  metadata: {
    timestamp: Date;
    sessionId: string;
    deviceType: string;
    language: string;
    [key: string]: any;
  };
  createdAt: Date;
}

interface QuestionPattern {
  pattern: string;
  category: string;
  confidence: number;
  examples: string[];
  responseTemplate: string;
}

interface UserProfile {
  userId: string;
  questionPreferences: Record<string, number>;
  commonThemes: string[];
  preferredResponseStyle: 'mystical' | 'practical' | 'empathetic' | 'direct';
  questionComplexity: 'simple' | 'moderate' | 'complex';
  emotionalTone: 'positive' | 'negative' | 'neutral' | 'anxious' | 'hopeful';
  zodiacInfluence: Record<string, number>;
  ageGroup: string;
  subscriptionLevel: string;
}

class AITrainingService {
  private trainingDataSchema: Schema;
  private questionPatterns: Map<string, QuestionPattern> = new Map();
  private userProfiles: Map<string, UserProfile> = new Map();

  constructor() {
    this.trainingDataSchema = new Schema<ITrainingData>({
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      question: { type: String, required: true, maxlength: 1000 },
      questionType: { type: String, required: true, enum: ['tarot', 'horoscope', 'magic8ball', 'ai_chat', 'general'] },
      category: { type: String, required: true, enum: ['love', 'career', 'health', 'finance', 'relationships', 'spiritual', 'general'] },
      sentiment: { type: String, required: true, enum: ['positive', 'negative', 'neutral', 'anxious', 'hopeful'] },
      complexity: { type: String, required: true, enum: ['simple', 'moderate', 'complex'] },
      userContext: {
        zodiacSign: String,
        age: Number,
        subscription: String,
        totalReadings: Number,
        readingStreak: Number
      },
      aiResponse: String,
      userRating: { type: Number, min: 1, max: 5 },
      userFeedback: String,
      metadata: {
        type: Schema.Types.Mixed,
        default: {}
      }
    }, { timestamps: true });

    this.initializeQuestionPatterns();
  }

  // Initialize common question patterns
  private initializeQuestionPatterns(): void {
    const patterns = [
      {
        pattern: 'love|relationship|boyfriend|girlfriend|marriage|dating',
        category: 'love',
        confidence: 0.9,
        examples: ['Will I find love?', 'Is my relationship going well?', 'Should I get married?'],
        responseTemplate: 'Love and relationships are complex journeys. The cards/spirits suggest...'
      },
      {
        pattern: 'job|career|work|promotion|salary|business',
        category: 'career',
        confidence: 0.9,
        examples: ['Will I get the job?', 'Should I change careers?', 'Will I get promoted?'],
        responseTemplate: 'Your career path is influenced by your actions and decisions. The guidance suggests...'
      },
      {
        pattern: 'health|sick|illness|medical|doctor|hospital',
        category: 'health',
        confidence: 0.9,
        examples: ['Will I get better?', 'Is my health improving?', 'Should I see a doctor?'],
        responseTemplate: 'Health is a precious gift. The spiritual guidance indicates...'
      },
      {
        pattern: 'money|financial|debt|investment|rich|poor',
        category: 'finance',
        confidence: 0.9,
        examples: ['Will I be rich?', 'Should I invest?', 'Will I get out of debt?'],
        responseTemplate: 'Financial matters require both practical planning and spiritual guidance. The signs suggest...'
      },
      {
        pattern: 'future|tomorrow|next week|next month|next year',
        category: 'general',
        confidence: 0.8,
        examples: ['What will happen tomorrow?', 'What does next month hold?', 'What is my future?'],
        responseTemplate: 'The future is shaped by your present actions. The spiritual guidance reveals...'
      }
    ];

    patterns.forEach(p => {
      this.questionPatterns.set(p.category, p);
    });
  }

  // Collect training data from user interactions
  async collectTrainingData(
    userId: string,
    question: string,
    questionType: string,
    aiResponse?: string,
    userRating?: number,
    userFeedback?: string
  ): Promise<ITrainingData> {
    try {
      // Get user context
      const user = await mongoose.model('User').findById(userId);
      if (!user) throw new Error('User not found');

      // Analyze question
      const analysis = await this.analyzeQuestion(question);
      
      // Create training data
      const trainingData = new (mongoose.model('TrainingData', this.trainingDataSchema))({
        userId,
        question,
        questionType,
        category: analysis.category,
        sentiment: analysis.sentiment,
        complexity: analysis.complexity,
        userContext: {
          zodiacSign: user.zodiacSign,
          age: user.age,
          subscription: user.subscription.type,
          totalReadings: user.stats.totalReadings,
          readingStreak: user.stats.readingStreak
        },
        aiResponse,
        userRating,
        userFeedback,
        metadata: {
          timestamp: new Date(),
          sessionId: this.generateSessionId(),
          deviceType: 'unknown', // Would be extracted from request
          language: user.preferences.language
        }
      });

      await trainingData.save();
      
      // Update user profile
      await this.updateUserProfile(userId, analysis);
      
      return trainingData as unknown as ITrainingData;
    } catch (error) {
      console.error('Error collecting training data:', error);
      throw error;
    }
  }

  // Analyze question to extract patterns and context
  private async analyzeQuestion(question: string): Promise<{
    category: string;
    sentiment: string;
    complexity: string;
  }> {
    const lowerQuestion = question.toLowerCase();
    
    // Determine category
    let category = 'general';
    let maxConfidence = 0;
    
    for (const [cat, pattern] of this.questionPatterns) {
      const regex = new RegExp(pattern.pattern, 'i');
      if (regex.test(lowerQuestion) && pattern.confidence > maxConfidence) {
        category = cat;
        maxConfidence = pattern.confidence;
      }
    }

    // Determine sentiment
    const sentiment = this.analyzeSentiment(question);
    
    // Determine complexity
    const complexity = this.analyzeComplexity(question);

    return { category, sentiment, complexity };
  }

  // Analyze sentiment of the question
  private analyzeSentiment(question: string): string {
    const lowerQuestion = question.toLowerCase();
    
    // Positive indicators
    const positiveWords = ['happy', 'excited', 'hopeful', 'optimistic', 'love', 'success', 'good', 'great', 'wonderful'];
    const positiveCount = positiveWords.filter(word => lowerQuestion.includes(word)).length;
    
    // Negative indicators
    const negativeWords = ['sad', 'worried', 'anxious', 'scared', 'fear', 'bad', 'terrible', 'awful', 'hate'];
    const negativeCount = negativeWords.filter(word => lowerQuestion.includes(word)).length;
    
    // Anxious indicators
    const anxiousWords = ['anxious', 'worried', 'nervous', 'scared', 'fear', 'afraid', 'concerned'];
    const anxiousCount = anxiousWords.filter(word => lowerQuestion.includes(word)).length;
    
    // Hopeful indicators
    const hopefulWords = ['hopeful', 'wish', 'dream', 'hope', 'believe', 'faith'];
    const hopefulCount = hopefulWords.filter(word => lowerQuestion.includes(word)).length;

    if (anxiousCount > 0) return 'anxious';
    if (hopefulCount > 0) return 'hopeful';
    if (positiveCount > negativeCount) return 'positive';
    if (negativeCount > positiveCount) return 'negative';
    return 'neutral';
  }

  // Analyze complexity of the question
  private analyzeComplexity(question: string): string {
    const wordCount = question.split(' ').length;
    const questionMarks = (question.match(/\?/g) || []).length;
    const hasMultipleQuestions = questionMarks > 1;
    const hasComplexWords = /should|would|could|might|perhaps|maybe|possibly/i.test(question);
    
    if (wordCount > 20 || hasMultipleQuestions || hasComplexWords) {
      return 'complex';
    } else if (wordCount > 10) {
      return 'moderate';
    } else {
      return 'simple';
    }
  }

  // Update user profile based on question analysis
  private async updateUserProfile(userId: string, analysis: any): Promise<void> {
    let profile = this.userProfiles.get(userId);
    
    if (!profile) {
      profile = {
        userId,
        questionPreferences: {},
        commonThemes: [],
        preferredResponseStyle: 'practical',
        questionComplexity: 'simple',
        emotionalTone: 'neutral',
        zodiacInfluence: {},
        ageGroup: 'unknown',
        subscriptionLevel: 'free'
      };
    }

    // Update preferences
    if (!profile.questionPreferences[analysis.category]) {
      profile.questionPreferences[analysis.category] = 0;
    }
    profile.questionPreferences[analysis.category]++;

    // Update common themes
    if (!profile.commonThemes.includes(analysis.category)) {
      profile.commonThemes.push(analysis.category);
    }

    // Update emotional tone
    profile.emotionalTone = analysis.sentiment;

    // Update complexity
    profile.questionComplexity = analysis.complexity;

    this.userProfiles.set(userId, profile);
  }

  // Generate personalized AI responses based on user profile
  async generatePersonalizedResponse(
    userId: string,
    question: string,
    questionType: string
  ): Promise<string> {
    try {
      const profile = this.userProfiles.get(userId);
      const analysis = await this.analyzeQuestion(question);
      
      if (!profile) {
        return this.generateGenericResponse(question, questionType);
      }

      // Get user's reading history for context
      const userReadings = await mongoose.model('Reading').find({ userId }).limit(10).sort({ createdAt: -1 });
      
      // Build personalized context
      const personalizedContext = this.buildPersonalizedContext(profile, analysis, userReadings);
      
      // Generate response based on user profile
      return this.generateContextualResponse(question, personalizedContext, questionType);
    } catch (error) {
      console.error('Error generating personalized response:', error);
      return this.generateGenericResponse(question, questionType);
    }
  }

  // Build personalized context for AI response
  private buildPersonalizedContext(
    profile: UserProfile,
    analysis: any,
    userReadings: any[]
  ): any {
    return {
      userProfile: profile,
      questionAnalysis: analysis,
      readingHistory: userReadings.map(r => ({
        type: r.type,
        question: r.question,
        result: r.result,
        rating: r.rating
      })),
      preferredStyle: profile.preferredResponseStyle,
      commonThemes: profile.commonThemes,
      emotionalTone: profile.emotionalTone
    };
  }

  // Generate contextual response
  private generateContextualResponse(
    question: string,
    context: any,
    questionType: string
  ): string {
    const { userProfile, questionAnalysis, preferredStyle } = context;
    
    // Base response templates based on style
    const styleTemplates = {
      mystical: 'The cosmic energies reveal that...',
      practical: 'Based on the spiritual guidance, here\'s what you should know...',
      empathetic: 'I understand your concern. The spiritual wisdom suggests...',
      direct: 'The answer to your question is...'
    };

    const baseTemplate = styleTemplates[preferredStyle as keyof typeof styleTemplates] || styleTemplates.practical;
    
    // Add personalized elements
    let response = baseTemplate;
    
    // Add zodiac influence if available
    if (userProfile.zodiacInfluence && Object.keys(userProfile.zodiacInfluence).length > 0) {
      response += ` Your ${Object.keys(userProfile.zodiacInfluence)[0]} nature influences this situation.`;
    }
    
    // Add emotional tone consideration
    if (questionAnalysis.sentiment === 'anxious') {
      response += ' Take a deep breath and trust the process.';
    } else if (questionAnalysis.sentiment === 'hopeful') {
      response += ' Your positive energy is a powerful force.';
    }
    
    return response;
  }

  // Generate generic response when no profile exists
  private generateGenericResponse(question: string, questionType: string): string {
    const genericResponses = {
      tarot: 'The cards hold wisdom for your question. Trust your intuition as you seek guidance.',
      horoscope: 'The stars align to provide insight into your situation. Trust the cosmic guidance.',
      magic8ball: 'The mystical forces are at work. The answer will reveal itself in time.',
      ai_chat: 'I sense you\'re seeking guidance. Trust your inner wisdom and the universe will provide answers.',
      general: 'The spiritual realm offers guidance for your question. Trust the process and remain open to signs.'
    };
    
    return genericResponses[questionType as keyof typeof genericResponses] || genericResponses.general;
  }

  // Train AI model based on collected data
  async trainAIModel(): Promise<any> {
    try {
      // Get training data
      const trainingData = await mongoose.model('TrainingData', this.trainingDataSchema)
        .find({ userRating: { $gte: 3 } }) // Only use positive feedback
        .limit(1000)
        .sort({ createdAt: -1 });

      if (trainingData.length < 100) {
        throw new Error('Insufficient training data. Need at least 100 positive examples.');
      }

      // Analyze patterns
      const patterns = await this.analyzeTrainingPatterns(trainingData as unknown as ITrainingData[]);
      
      // Update question patterns
      this.updateQuestionPatterns(patterns);
      
      // Generate model insights
      const insights = await this.generateModelInsights(trainingData as unknown as ITrainingData[]);
      
      return {
        success: true,
        patterns,
        insights,
        trainingDataCount: trainingData.length
      };
    } catch (error) {
      console.error('Error training AI model:', error);
      throw error;
    }
  }

  // Analyze training patterns
  private async analyzeTrainingPatterns(trainingData: ITrainingData[]): Promise<{
    categories: Record<string, number>;
    sentiments: Record<string, number>;
    complexities: Record<string, number>;
    userProfiles: Record<string, any>;
    responseStyles: Record<string, any>;
  }> {
    const patterns: {
      categories: Record<string, number>;
      sentiments: Record<string, number>;
      complexities: Record<string, number>;
      userProfiles: Record<string, any>;
      responseStyles: Record<string, any>;
    } = {
      categories: {},
      sentiments: {},
      complexities: {},
      userProfiles: {},
      responseStyles: {}
    };

    trainingData.forEach(data => {
      // Category analysis
      if (!patterns.categories[data.category]) {
        patterns.categories[data.category] = 0;
      }
      patterns.categories[data.category]++;

      // Sentiment analysis
      if (!patterns.sentiments[data.sentiment]) {
        patterns.sentiments[data.sentiment] = 0;
      }
      patterns.sentiments[data.sentiment]++;

      // Complexity analysis
      if (!patterns.complexities[data.complexity]) {
        patterns.complexities[data.complexity] = 0;
      }
      patterns.complexities[data.complexity]++;
    });

    return patterns;
  }

  // Update question patterns based on training data
  private updateQuestionPatterns(patterns: {
    categories: Record<string, number>;
    sentiments: Record<string, number>;
    complexities: Record<string, number>;
    userProfiles: Record<string, any>;
    responseStyles: Record<string, any>;
  }): void {
    // Update existing patterns with new insights
    for (const [category, count] of Object.entries(patterns.categories)) {
      const existingPattern = this.questionPatterns.get(category);
      if (existingPattern) {
        existingPattern.confidence = Math.min(0.95, existingPattern.confidence + 0.1);
      }
    }
  }

  // Generate model insights
  private async generateModelInsights(trainingData: ITrainingData[]): Promise<{
    totalQuestions: number;
    averageRating: number;
    topCategories: [string, number][];
    topSentiments: [string, number][];
    userEngagement: Record<string, any>;
    improvementSuggestions: string[];
  }> {
    const insights: {
      totalQuestions: number;
      averageRating: number;
      topCategories: [string, number][];
      topSentiments: [string, number][];
      userEngagement: Record<string, any>;
      improvementSuggestions: string[];
    } = {
      totalQuestions: trainingData.length,
      averageRating: 0,
      topCategories: [],
      topSentiments: [],
      userEngagement: {},
      improvementSuggestions: []
    };

    // Calculate average rating
    const ratedData = trainingData.filter(d => d.userRating);
    if (ratedData.length > 0) {
      insights.averageRating = ratedData.reduce((sum, d) => sum + (d.userRating || 0), 0) / ratedData.length;
    }

    // Top categories
    const categoryCounts: Record<string, number> = {};
    trainingData.forEach(d => {
      categoryCounts[d.category] = (categoryCounts[d.category] || 0) + 1;
    });
    insights.topCategories = Object.entries(categoryCounts)
      .sort(([,a], [,b]) => (b as number) - (a as number))
      .slice(0, 5) as [string, number][];

    // Top sentiments
    const sentimentCounts: Record<string, number> = {};
    trainingData.forEach(d => {
      sentimentCounts[d.sentiment] = (sentimentCounts[d.sentiment] || 0) + 1;
    });
    insights.topSentiments = Object.entries(sentimentCounts)
      .sort(([,a], [,b]) => (b as number) - (a as number))
      .slice(0, 3) as [string, number][];

    return insights;
  }

  // Get user profile
  getUserProfile(userId: string): UserProfile | null {
    return this.userProfiles.get(userId) || null;
  }

  // Get training statistics
  async getTrainingStatistics(): Promise<any> {
    try {
      const totalData = await mongoose.model('TrainingData', this.trainingDataSchema).countDocuments();
      const ratedData = await mongoose.model('TrainingData', this.trainingDataSchema).countDocuments({ userRating: { $exists: true } });
      const averageRating = await mongoose.model('TrainingData', this.trainingDataSchema).aggregate([
        { $match: { userRating: { $exists: true } } },
        { $group: { _id: null, avgRating: { $avg: '$userRating' } } }
      ]);

      return {
        totalTrainingData: totalData,
        ratedData,
        averageRating: averageRating[0]?.avgRating || 0,
        userProfiles: this.userProfiles.size,
        questionPatterns: this.questionPatterns.size
      };
    } catch (error) {
      console.error('Error getting training statistics:', error);
      throw error;
    }
  }

  // Generate session ID
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const aiTrainingService = new AITrainingService();
export default AITrainingService;
