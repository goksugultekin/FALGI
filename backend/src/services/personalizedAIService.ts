import { aiTrainingService } from './aiTrainingService';
import { IUser } from '../models/User.model';
import { IReading } from '../models/Reading.model';
import mongoose from 'mongoose';

interface PersonalizedContext {
  userId: string;
  userProfile: any;
  questionHistory: any[];
  readingPreferences: any;
  emotionalState: string;
  zodiacInfluence: any;
  ageGroup: string;
  subscriptionLevel: string;
}

interface AIResponse {
  response: string;
  confidence: number;
  personalizationLevel: 'low' | 'medium' | 'high';
  suggestedFollowUp: string[];
  emotionalTone: string;
  responseStyle: string;
}

class PersonalizedAIService {
  private userContexts: Map<string, PersonalizedContext> = new Map();
  private responseTemplates: Map<string, any> = new Map();
  private learningRate = 0.1;

  constructor() {
    this.initializeResponseTemplates();
  }

  // Initialize response templates for different scenarios
  private initializeResponseTemplates(): void {
    this.responseTemplates.set('love_positive', {
      mystical: 'The cosmic energies of love surround you. Your heart is open to receive the blessings of romance.',
      practical: 'Love is a journey that requires both patience and action. Focus on being your authentic self.',
      empathetic: 'I feel your hopeful heart. Love will find you when you least expect it, but most need it.',
      direct: 'Your love life is about to take a positive turn. Trust the process and stay open to new connections.'
    });

    this.responseTemplates.set('career_anxious', {
      mystical: 'The universe is testing your resolve. This challenge will strengthen your professional path.',
      practical: 'Career transitions require strategic planning. Focus on your skills and network actively.',
      empathetic: 'I understand your career concerns. Remember, every expert was once a beginner.',
      direct: 'Your career path is evolving. Embrace change as an opportunity for growth.'
    });

    this.responseTemplates.set('health_hopeful', {
      mystical: 'Your body is a temple of healing. The spiritual energies support your wellness journey.',
      practical: 'Health is your greatest wealth. Maintain balance in all aspects of your life.',
      empathetic: 'Your positive attitude towards health is your greatest asset. Keep nurturing your well-being.',
      direct: 'Your health is improving. Continue your current practices and trust your body\'s wisdom.'
    });

    this.responseTemplates.set('finance_negative', {
      mystical: 'Financial abundance flows to those who align with their purpose. Trust in your worth.',
      practical: 'Financial stability comes from consistent action. Create a plan and stick to it.',
      empathetic: 'Money stress is real and valid. Focus on what you can control and seek support when needed.',
      direct: 'Your financial situation will improve with disciplined action and positive mindset.'
    });
  }

  // Generate personalized AI response
  async generatePersonalizedResponse(
    userId: string,
    question: string,
    questionType: string,
    userInfo?: any
  ): Promise<AIResponse> {
    try {
      // Get or create user context
      let context = this.userContexts.get(userId);
      if (!context) {
        context = await this.buildUserContext(userId);
        this.userContexts.set(userId, context);
      }

      // Analyze question for personalization
      const questionAnalysis = await this.analyzeQuestionForPersonalization(question, context);
      
      // Generate personalized response
      const response = await this.generateContextualResponse(
        question,
        questionType,
        context,
        questionAnalysis
      );

      // Learn from this interaction
      await this.learnFromInteraction(userId, question, response, userInfo);

      return response;
    } catch (error) {
      console.error('Error generating personalized response:', error);
      return this.getFallbackResponse(question, questionType);
    }
  }

  // Build comprehensive user context
  private async buildUserContext(userId: string): Promise<PersonalizedContext> {
    try {
      // Get user data
      const user = await mongoose.model('User').findById(userId);
      if (!user) throw new Error('User not found');

      // Get user's reading history
      const readingHistory = await mongoose.model('Reading')
        .find({ userId })
        .sort({ createdAt: -1 })
        .limit(20);

      // Get user profile from training service
      const userProfile = aiTrainingService.getUserProfile(userId);

      // Analyze reading preferences
      const readingPreferences = this.analyzeReadingPreferences(readingHistory);

      // Determine emotional state
      const emotionalState = this.determineEmotionalState(readingHistory, userProfile);

      // Get zodiac influence
      const zodiacInfluence = this.getZodiacInfluence(user.zodiacSign, readingHistory);

      // Determine age group
      const ageGroup = this.determineAgeGroup(user.age);

      return {
        userId,
        userProfile,
        questionHistory: readingHistory.map(r => ({
          question: r.question,
          type: r.type,
          rating: r.rating,
          timestamp: r.createdAt
        })),
        readingPreferences,
        emotionalState,
        zodiacInfluence,
        ageGroup,
        subscriptionLevel: user.subscription.type
      };
    } catch (error) {
      console.error('Error building user context:', error);
      throw error;
    }
  }

  // Analyze reading preferences from history
  private analyzeReadingPreferences(readingHistory: any[]): any {
    const preferences = {
      favoriteTypes: {},
      averageRating: 0,
      readingFrequency: 0,
      preferredTimeOfDay: {},
      emotionalPatterns: {}
    };

    if (readingHistory.length === 0) return preferences;

    // Analyze favorite types
    readingHistory.forEach(reading => {
      if (!preferences.favoriteTypes[reading.type]) {
        preferences.favoriteTypes[reading.type] = 0;
      }
      preferences.favoriteTypes[reading.type]++;
    });

    // Calculate average rating
    const ratedReadings = readingHistory.filter(r => r.rating);
    if (ratedReadings.length > 0) {
      preferences.averageRating = ratedReadings.reduce((sum, r) => sum + r.rating, 0) / ratedReadings.length;
    }

    // Calculate reading frequency
    const daysSinceFirstReading = (Date.now() - readingHistory[readingHistory.length - 1].createdAt.getTime()) / (1000 * 60 * 60 * 24);
    preferences.readingFrequency = readingHistory.length / Math.max(daysSinceFirstReading, 1);

    return preferences;
  }

  // Determine emotional state from reading history
  private determineEmotionalState(readingHistory: any[], userProfile: any): string {
    if (readingHistory.length === 0) return 'neutral';

    // Analyze recent readings for emotional patterns
    const recentReadings = readingHistory.slice(0, 5);
    const emotionalIndicators = {
      anxious: 0,
      hopeful: 0,
      positive: 0,
      negative: 0,
      neutral: 0
    };

    recentReadings.forEach(reading => {
      if (reading.question) {
        const question = reading.question.toLowerCase();
        if (question.includes('worried') || question.includes('anxious') || question.includes('scared')) {
          emotionalIndicators.anxious++;
        } else if (question.includes('hopeful') || question.includes('excited') || question.includes('optimistic')) {
          emotionalIndicators.hopeful++;
        } else if (question.includes('happy') || question.includes('good') || question.includes('great')) {
          emotionalIndicators.positive++;
        } else if (question.includes('sad') || question.includes('bad') || question.includes('terrible')) {
          emotionalIndicators.negative++;
        } else {
          emotionalIndicators.neutral++;
        }
      }
    });

    // Return the most common emotional state
    return Object.entries(emotionalIndicators)
      .sort(([,a], [,b]) => (b as number) - (a as number))[0][0];
  }

  // Get zodiac influence on user's questions
  private getZodiacInfluence(zodiacSign: string | undefined, readingHistory: any[]): any {
    if (!zodiacSign) return {};

    const zodiacTraits = {
      'Aries': { energy: 'high', approach: 'direct', focus: 'action' },
      'Taurus': { energy: 'steady', approach: 'practical', focus: 'stability' },
      'Gemini': { energy: 'variable', approach: 'curious', focus: 'communication' },
      'Cancer': { energy: 'emotional', approach: 'intuitive', focus: 'relationships' },
      'Leo': { energy: 'dramatic', approach: 'confident', focus: 'recognition' },
      'Virgo': { energy: 'analytical', approach: 'methodical', focus: 'perfection' },
      'Libra': { energy: 'balanced', approach: 'diplomatic', focus: 'harmony' },
      'Scorpio': { energy: 'intense', approach: 'transformative', focus: 'depth' },
      'Sagittarius': { energy: 'adventurous', approach: 'philosophical', focus: 'growth' },
      'Capricorn': { energy: 'disciplined', approach: 'strategic', focus: 'achievement' },
      'Aquarius': { energy: 'innovative', approach: 'independent', focus: 'progress' },
      'Pisces': { energy: 'dreamy', approach: 'compassionate', focus: 'spirituality' }
    };

    return zodiacTraits[zodiacSign as keyof typeof zodiacTraits] || {};
  }

  // Determine age group
  private determineAgeGroup(age: number | undefined): string {
    if (!age) return 'unknown';
    if (age < 18) return 'teen';
    if (age < 25) return 'young_adult';
    if (age < 35) return 'adult';
    if (age < 50) return 'middle_aged';
    if (age < 65) return 'mature';
    return 'senior';
  }

  // Analyze question for personalization
  private async analyzeQuestionForPersonalization(
    question: string,
    context: PersonalizedContext
  ): Promise<any> {
    const analysis = {
      category: 'general',
      sentiment: 'neutral',
      complexity: 'simple',
      urgency: 'low',
      personalRelevance: 'medium'
    };

    // Determine category
    const categoryKeywords = {
      love: ['love', 'relationship', 'boyfriend', 'girlfriend', 'marriage', 'dating'],
      career: ['job', 'work', 'career', 'promotion', 'business'],
      health: ['health', 'sick', 'medical', 'doctor', 'hospital'],
      finance: ['money', 'financial', 'debt', 'investment', 'rich'],
      spiritual: ['spiritual', 'soul', 'purpose', 'meaning', 'destiny']
    };

    for (const [category, keywords] of Object.entries(categoryKeywords)) {
      if (keywords.some(keyword => question.toLowerCase().includes(keyword))) {
        analysis.category = category;
        break;
      }
    }

    // Determine sentiment
    const sentimentKeywords = {
      positive: ['happy', 'excited', 'hopeful', 'optimistic'],
      negative: ['sad', 'worried', 'scared', 'anxious'],
      neutral: ['what', 'how', 'when', 'where', 'why']
    };

    for (const [sentiment, keywords] of Object.entries(sentimentKeywords)) {
      if (keywords.some(keyword => question.toLowerCase().includes(keyword))) {
        analysis.sentiment = sentiment;
        break;
      }
    }

    // Determine complexity
    const wordCount = question.split(' ').length;
    if (wordCount > 20) analysis.complexity = 'complex';
    else if (wordCount > 10) analysis.complexity = 'moderate';

    // Determine urgency
    const urgencyKeywords = ['urgent', 'asap', 'immediately', 'quickly', 'now'];
    if (urgencyKeywords.some(keyword => question.toLowerCase().includes(keyword))) {
      analysis.urgency = 'high';
    }

    // Determine personal relevance based on user history
    const relevantCategories = Object.keys(context.readingPreferences.favoriteTypes);
    if (relevantCategories.includes(analysis.category)) {
      analysis.personalRelevance = 'high';
    }

    return analysis;
  }

  // Generate contextual response
  private async generateContextualResponse(
    question: string,
    questionType: string,
    context: PersonalizedContext,
    questionAnalysis: any
  ): Promise<AIResponse> {
    // Determine response style based on user preferences
    const responseStyle = this.determineResponseStyle(context, questionAnalysis);
    
    // Get appropriate template
    const templateKey = `${questionAnalysis.category}_${questionAnalysis.sentiment}`;
    const template = this.responseTemplates.get(templateKey) || this.responseTemplates.get('love_positive');
    
    // Generate base response
    let response = template[responseStyle] || template.practical;
    
    // Add personalization elements
    response = this.addPersonalizationElements(response, context, questionAnalysis);
    
    // Add zodiac influence
    if (context.zodiacInfluence && Object.keys(context.zodiacInfluence).length > 0) {
      response += this.addZodiacInfluence(context.zodiacInfluence, questionAnalysis);
    }
    
    // Add age-appropriate guidance
    response += this.addAgeAppropriateGuidance(context.ageGroup, questionAnalysis);
    
    // Calculate confidence and personalization level
    const confidence = this.calculateResponseConfidence(context, questionAnalysis);
    const personalizationLevel = this.calculatePersonalizationLevel(context, questionAnalysis);
    
    // Generate suggested follow-up questions
    const suggestedFollowUp = this.generateFollowUpQuestions(questionAnalysis, context);
    
    return {
      response,
      confidence,
      personalizationLevel,
      suggestedFollowUp,
      emotionalTone: questionAnalysis.sentiment,
      responseStyle
    };
  }

  // Determine response style based on user preferences
  private determineResponseStyle(context: PersonalizedContext, questionAnalysis: any): string {
    // Check user's reading preferences
    const favoriteTypes = context.readingPreferences.favoriteTypes;
    
    // If user prefers AI readings, use more mystical style
    if (favoriteTypes.ai_chat > 0) {
      return 'mystical';
    }
    
    // If user prefers practical readings, use practical style
    if (favoriteTypes.tarot > 0 || favoriteTypes.horoscope > 0) {
      return 'practical';
    }
    
    // If user is anxious, use empathetic style
    if (context.emotionalState === 'anxious' || questionAnalysis.sentiment === 'negative') {
      return 'empathetic';
    }
    
    // If user is hopeful, use mystical style
    if (context.emotionalState === 'hopeful' || questionAnalysis.sentiment === 'positive') {
      return 'mystical';
    }
    
    // Default to practical
    return 'practical';
  }

  // Add personalization elements to response
  private addPersonalizationElements(
    response: string,
    context: PersonalizedContext,
    questionAnalysis: any
  ): string {
    let personalizedResponse = response;
    
    // Add user's name if available
    if (context.userProfile && context.userProfile.name) {
      personalizedResponse = personalizedResponse.replace('you', context.userProfile.name);
    }
    
    // Add emotional support based on user's state
    if (context.emotionalState === 'anxious') {
      personalizedResponse += ' Remember, you have the strength to overcome any challenge.';
    } else if (context.emotionalState === 'hopeful') {
      personalizedResponse += ' Your positive energy is a powerful force for good.';
    }
    
    // Add subscription-specific guidance
    if (context.subscriptionLevel === 'premium' || context.subscriptionLevel === 'pro') {
      personalizedResponse += ' As a premium member, you have access to deeper insights and guidance.';
    }
    
    return personalizedResponse;
  }

  // Add zodiac influence to response
  private addZodiacInfluence(zodiacInfluence: any, questionAnalysis: any): string {
    if (!zodiacInfluence || Object.keys(zodiacInfluence).length === 0) return '';
    
    const influence = zodiacInfluence;
    let zodiacMessage = '';
    
    if (influence.energy === 'high') {
      zodiacMessage = ' Your natural energy will help you take action on this matter.';
    } else if (influence.energy === 'steady') {
      zodiacMessage = ' Your steady approach will serve you well in this situation.';
    } else if (influence.energy === 'emotional') {
      zodiacMessage = ' Trust your emotional intelligence in this matter.';
    }
    
    return zodiacMessage;
  }

  // Add age-appropriate guidance
  private addAgeAppropriateGuidance(ageGroup: string, questionAnalysis: any): string {
    const ageGuidance = {
      teen: ' Remember, you\'re still discovering who you are. Trust the journey.',
      young_adult: ' This is a time of growth and discovery. Embrace the learning process.',
      adult: ' Your life experience gives you wisdom to navigate this situation.',
      middle_aged: ' Your maturity and experience are valuable assets.',
      mature: ' Your wisdom and life experience will guide you well.',
      senior: ' Your lifetime of experience provides valuable perspective.'
    };
    
    return ageGuidance[ageGroup as keyof typeof ageGuidance] || '';
  }

  // Calculate response confidence
  private calculateResponseConfidence(context: PersonalizedContext, questionAnalysis: any): number {
    let confidence = 0.5; // Base confidence
    
    // Increase confidence based on user history
    if (context.questionHistory.length > 10) confidence += 0.2;
    if (context.readingPreferences.averageRating > 4) confidence += 0.2;
    
    // Increase confidence based on question analysis
    if (questionAnalysis.personalRelevance === 'high') confidence += 0.1;
    if (questionAnalysis.complexity === 'simple') confidence += 0.1;
    
    return Math.min(0.95, confidence);
  }

  // Calculate personalization level
  private calculatePersonalizationLevel(context: PersonalizedContext, questionAnalysis: any): 'low' | 'medium' | 'high' {
    let score = 0;
    
    // User history
    if (context.questionHistory.length > 5) score += 1;
    if (context.readingPreferences.averageRating > 4) score += 1;
    
    // Question relevance
    if (questionAnalysis.personalRelevance === 'high') score += 1;
    if (questionAnalysis.category !== 'general') score += 1;
    
    // User profile completeness
    if (context.userProfile && Object.keys(context.userProfile).length > 0) score += 1;
    
    if (score >= 4) return 'high';
    if (score >= 2) return 'medium';
    return 'low';
  }

  // Generate follow-up questions
  private generateFollowUpQuestions(questionAnalysis: any, context: PersonalizedContext): string[] {
    const followUps = [];
    
    if (questionAnalysis.category === 'love') {
      followUps.push('What specific aspect of your love life concerns you most?');
      followUps.push('Are you looking for guidance on a current relationship or future love?');
    } else if (questionAnalysis.category === 'career') {
      followUps.push('What career goals are you working towards?');
      followUps.push('Are you considering a career change or advancement?');
    } else if (questionAnalysis.category === 'health') {
      followUps.push('What aspect of your health would you like to focus on?');
      followUps.push('Are you seeking guidance for physical or emotional wellness?');
    }
    
    return followUps.slice(0, 3); // Limit to 3 follow-up questions
  }

  // Learn from user interaction
  private async learnFromInteraction(
    userId: string,
    question: string,
    response: AIResponse,
    userInfo?: any
  ): Promise<void> {
    try {
      // Collect training data
      await aiTrainingService.collectTrainingData(
        userId,
        question,
        'ai_chat',
        response.response,
        userInfo?.rating,
        userInfo?.feedback
      );
      
      // Update user context
      const context = this.userContexts.get(userId);
      if (context) {
        // Update emotional state based on response
        if (response.emotionalTone === 'positive') {
          context.emotionalState = 'hopeful';
        } else if (response.emotionalTone === 'negative') {
          context.emotionalState = 'anxious';
        }
        
        this.userContexts.set(userId, context);
      }
    } catch (error) {
      console.error('Error learning from interaction:', error);
    }
  }

  // Get fallback response
  private getFallbackResponse(question: string, questionType: string): AIResponse {
    const fallbackResponses = {
      tarot: 'The cards hold wisdom for your question. Trust your intuition as you seek guidance.',
      horoscope: 'The stars align to provide insight into your situation. Trust the cosmic guidance.',
      magic8ball: 'The mystical forces are at work. The answer will reveal itself in time.',
      ai_chat: 'I sense you\'re seeking guidance. Trust your inner wisdom and the universe will provide answers.',
      general: 'The spiritual realm offers guidance for your question. Trust the process and remain open to signs.'
    };
    
    return {
      response: fallbackResponses[questionType as keyof typeof fallbackResponses] || fallbackResponses.general,
      confidence: 0.5,
      personalizationLevel: 'low',
      suggestedFollowUp: ['What specific guidance are you seeking?'],
      emotionalTone: 'neutral',
      responseStyle: 'practical'
    };
  }

  // Get user context
  getUserContext(userId: string): PersonalizedContext | null {
    return this.userContexts.get(userId) || null;
  }

  // Update user context
  updateUserContext(userId: string, context: PersonalizedContext): void {
    this.userContexts.set(userId, context);
  }

  // Clear user context
  clearUserContext(userId: string): void {
    this.userContexts.delete(userId);
  }
}

// Export singleton instance
export const personalizedAIService = new PersonalizedAIService();
export default PersonalizedAIService;













