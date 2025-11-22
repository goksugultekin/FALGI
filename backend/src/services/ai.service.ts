import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';

interface AIConfig {
  anthropic?: {
    apiKey: string;
    model: string;
  };
  google?: {
    apiKey: string;
    model: string;
  };
}

class AIService {
  private anthropic?: Anthropic;
  private google?: GoogleGenerativeAI;
  private fallbackEnabled: boolean = true;

  constructor(config: AIConfig) {
    // OpenAI bağlantısı kaldırıldı
    if (config.anthropic?.apiKey) {
      this.anthropic = new Anthropic({ apiKey: config.anthropic.apiKey });
    }
    if (config.google?.apiKey) {
      this.google = new GoogleGenerativeAI(config.google.apiKey);
    }
  }

  // Tarot Reading with AI - Enhanced with Personal Information
  async generateTarotReading(
    question: string,
    cards: Array<{ name: string; position: string; reversed: boolean }>,
    userInfo?: {
      name?: string;
      zodiacSign?: string;
      birthDate?: Date;
      age?: number;
      totalReadings?: number;
      readingStreak?: number;
      preferences?: { language: string; style: string };
    }
  ): Promise<string> {
    const systemPrompt = `You are a wise and experienced tarot reader with deep knowledge of the cards and their meanings. 
    You have access to the user's personal information to provide highly personalized and accurate readings.
    Use the user's zodiac sign, age, name, and reading history to create deeply personal interpretations.
    ${userInfo?.preferences?.language === 'tr' ? 'Respond in Turkish.' : 'Respond in English.'}
    ${userInfo?.preferences?.style === 'mystical' ? 'Use a more mystical and esoteric tone.' : 'Use a practical and accessible tone.'}`;

    // Build personalized context
    const personalContext = this.buildPersonalContext(userInfo);
    
    const userPrompt = `Personal Information:
${personalContext}

Question: "${question}"
    
Cards drawn:
${cards.map(card => 
  `${card.position}: ${card.name}${card.reversed ? ' (Reversed)' : ''}`
).join('\n')}

Please provide a comprehensive, personalized reading that:
1. Addresses the user's question directly using their personal context
2. Explains each card's meaning in its position, considering their zodiac sign and life stage
3. References their name and personal journey when appropriate
4. Provides practical guidance tailored to their specific situation
5. Maintains a positive and empowering tone
6. Uses their zodiac traits to enhance the interpretation`;

    // OpenAI bağlantısı kaldırıldı - fallback sistem kullanılıyor
    return this.getFallbackTarotReading();
  }

  // AI Chat for spiritual guidance
  async generateChatResponse(
    message: string,
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = [],
    userPreferences?: { language: string; style: string }
  ): Promise<string> {
    const systemPrompt = `You are a wise spiritual advisor and fortune teller. You provide guidance, insights, and wisdom to help people navigate life's challenges and opportunities. 
    Be empathetic, supportive, and offer practical advice while maintaining a mystical perspective.
    ${userPreferences?.language === 'tr' ? 'Respond in Turkish.' : 'Respond in English.'}
    ${userPreferences?.style === 'mystical' ? 'Use mystical language and references.' : 'Use practical, accessible language.'}`;

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...conversationHistory.slice(-6), // Keep last 6 messages for context
      { role: 'user' as const, content: message }
    ];

    // OpenAI bağlantısı kaldırıldı - fallback sistem kullanılıyor
    return this.getFallbackChatResponse();
  }

  // AI Horoscope Generation - Enhanced with Personal Information
  async generateHoroscope(
    zodiacSign: string,
    period: 'daily' | 'weekly' | 'monthly',
    userInfo?: {
      name?: string;
      birthDate?: Date;
      age?: number;
      zodiacSign?: string;
      totalReadings?: number;
      readingStreak?: number;
      preferences?: { language: string; style: string };
    }
  ): Promise<{
    career: string;
    love: string;
    health: string;
    finance: string;
    general: string;
    luckyNumber: number;
    luckyColor: string;
  }> {
    const systemPrompt = `You are an expert astrologer with deep knowledge of zodiac signs and their influences. 
    You have access to the user's personal information to create highly personalized horoscopes.
    Use their name, age, zodiac sign, and reading history to provide deeply personal astrological guidance.
    ${userInfo?.preferences?.language === 'tr' ? 'Respond in Turkish.' : 'Respond in English.'}
    ${userInfo?.preferences?.style === 'mystical' ? 'Use mystical astrological language.' : 'Use practical, accessible language.'}`;

    // Build personalized context for horoscope
    const personalContext = this.buildPersonalContext(userInfo);
    
    const userPrompt = `Personal Information:
${personalContext}

Create a ${period} horoscope for ${zodiacSign}. 
Include sections for: career, love, health, finance, and general guidance.
Also suggest a lucky number (1-99) and lucky color.
Make it highly personalized using their personal information and life stage.
Consider their age, name, and zodiac traits in each section.`;

    // OpenAI bağlantısı kaldırıldı - fallback sistem kullanılıyor
    return this.getFallbackHoroscope(zodiacSign, period);
  }

  // AI Numerology Analysis
  async generateNumerologyReading(
    lifePathNumber: number,
    birthDate: string,
    userPreferences?: { language: string; style: string }
  ): Promise<string> {
    const systemPrompt = `You are a numerology expert with deep knowledge of life path numbers and their meanings. 
    Provide detailed, personalized interpretations that help people understand their life purpose and challenges.
    ${userPreferences?.language === 'tr' ? 'Respond in Turkish.' : 'Respond in English.'}
    ${userPreferences?.style === 'mystical' ? 'Use mystical numerological language.' : 'Use practical, accessible language.'}`;

    const userPrompt = `Provide a comprehensive numerology reading for Life Path Number ${lifePathNumber} (born ${birthDate}). 
    Include insights about personality traits, life purpose, challenges, opportunities, and guidance for the future.`;

    // OpenAI bağlantısı kaldırıldı - fallback sistem kullanılıyor
    return this.getFallbackNumerologyReading();
  }

  // Batch processing for multiple requests - Fallback only (OpenAI removed)
  async processBatchRequest(
    batchPrompt: string,
    type: 'tarot' | 'horoscope' | 'numerology' | 'ai_chat'
  ): Promise<any[]> {
    // OpenAI bağlantısı kaldırıldı - fallback sistem kullanılıyor
    return this.getFallbackBatchResponse(type);
  }

  // Parse batch response when JSON parsing fails
  private parseBatchResponse(content: string): any[] {
    // Split by common separators and create individual responses
    const responses = content.split(/\n\n|\n---\n/).filter(r => r.trim());
    return responses.map(response => ({
      response: response.trim(),
      timestamp: new Date().toISOString()
    }));
  }

  // Get fallback batch response
  private getFallbackBatchResponse(type: string): any[] {
    const fallbacks = {
      tarot: "The cards reveal important insights about your current situation. Trust your intuition and remain open to guidance.",
      horoscope: "The stars align in your favor. Focus on your goals and trust the journey ahead.",
      numerology: "Your life path number holds valuable insights about your purpose and journey.",
      ai_chat: "I sense you're seeking guidance. Trust your inner wisdom and know that the answers you seek are within you."
    };

    return [{
      response: fallbacks[type as keyof typeof fallbacks] || fallbacks.ai_chat,
      timestamp: new Date().toISOString(),
      fallback: true
    }];
  }

  // Enhanced single request processing with queue integration
  async processQueuedRequest(
    type: 'tarot' | 'horoscope' | 'numerology' | 'ai_chat',
    data: any,
    userId: string
  ): Promise<any> {
    // Add to appropriate queue
    const { tarotQueue, horoscopeQueue, numerologyQueue, aiChatQueue } = await import('./requestQueue.service');
    
    let queue;
    switch (type) {
      case 'tarot':
        queue = tarotQueue;
        break;
      case 'horoscope':
        queue = horoscopeQueue;
        break;
      case 'numerology':
        queue = numerologyQueue;
        break;
      case 'ai_chat':
        queue = aiChatQueue;
        break;
      default:
        throw new Error(`Unknown request type: ${type}`);
    }

    return await queue.addRequest(type, data, userId);
  }

  // Build personalized context from user information
  private buildPersonalContext(userInfo?: {
    name?: string;
    zodiacSign?: string;
    birthDate?: Date;
    age?: number;
    totalReadings?: number;
    readingStreak?: number;
    preferences?: { language: string; style: string };
  }): string {
    if (!userInfo) return "No personal information available.";

    const context = [];
    
    if (userInfo.name) {
      context.push(`Name: ${userInfo.name}`);
    }
    
    if (userInfo.zodiacSign) {
      context.push(`Zodiac Sign: ${userInfo.zodiacSign}`);
    }
    
    if (userInfo.age) {
      context.push(`Age: ${userInfo.age} years old`);
    }
    
    if (userInfo.birthDate) {
      const birthYear = userInfo.birthDate.getFullYear();
      const currentYear = new Date().getFullYear();
      const age = currentYear - birthYear;
      context.push(`Birth Year: ${birthYear} (${age} years old)`);
    }
    
    if (userInfo.totalReadings !== undefined) {
      context.push(`Total Readings: ${userInfo.totalReadings} (${userInfo.totalReadings === 0 ? 'First time user' : 'Experienced user'})`);
    }
    
    if (userInfo.readingStreak !== undefined) {
      context.push(`Reading Streak: ${userInfo.readingStreak} days`);
    }
    
    // Add zodiac traits for better personalization
    if (userInfo.zodiacSign) {
      const zodiacTraits = this.getZodiacTraits(userInfo.zodiacSign);
      context.push(`Zodiac Traits: ${zodiacTraits}`);
    }
    
    // Add life stage context
    if (userInfo.age) {
      const lifeStage = this.getLifeStage(userInfo.age);
      context.push(`Life Stage: ${lifeStage}`);
    }
    
    return context.join('\n');
  }

  // Get zodiac traits for personalization
  private getZodiacTraits(zodiacSign: string): string {
    const traits = {
      'Aries': 'energetic, bold, pioneering, confident, impatient',
      'Taurus': 'grounded, determined, sensual, practical, stubborn',
      'Gemini': 'versatile, communicative, curious, adaptable, restless',
      'Cancer': 'intuitive, nurturing, emotional, protective, moody',
      'Leo': 'confident, generous, creative, dramatic, proud',
      'Virgo': 'analytical, practical, perfectionist, helpful, critical',
      'Libra': 'harmonious, diplomatic, social, indecisive, people-pleasing',
      'Scorpio': 'passionate, transformative, intense, secretive, jealous',
      'Sagittarius': 'adventurous, optimistic, philosophical, blunt, restless',
      'Capricorn': 'ambitious, disciplined, responsible, practical, pessimistic',
      'Aquarius': 'innovative, independent, humanitarian, eccentric, detached',
      'Pisces': 'empathetic, creative, intuitive, compassionate, escapist'
    };
    
    return traits[zodiacSign as keyof typeof traits] || 'unique and special';
  }

  // Get life stage for age-appropriate guidance
  private getLifeStage(age: number): string {
    if (age < 18) return 'Teenager - exploring identity and future paths';
    if (age < 25) return 'Young Adult - establishing independence and career';
    if (age < 35) return 'Early Career - building foundations and relationships';
    if (age < 45) return 'Mid-Career - seeking stability and advancement';
    if (age < 55) return 'Established Adult - focusing on legacy and wisdom';
    if (age < 65) return 'Pre-Retirement - planning for next phase';
    return 'Wise Elder - sharing knowledge and enjoying life';
  }

  // Fallback methods
  private getFallbackTarotReading(): string {
    return "The cards speak of change and opportunity. Trust your intuition and remain open to new possibilities. The universe is guiding you toward your highest good.";
  }

  private getFallbackChatResponse(): string {
    return "I sense you're seeking guidance. Trust your inner wisdom and know that the answers you seek are already within you. Take time for reflection and meditation.";
  }

  private getFallbackHoroscope(zodiacSign: string, period: string) {
    return {
      career: "Focus on your goals and maintain a positive attitude. Opportunities may arise when you least expect them.",
      love: "Open your heart to new connections and deepen existing relationships through honest communication.",
      health: "Listen to your body's needs and maintain balance in all aspects of your life.",
      finance: "Be mindful of your spending and consider long-term investments for future security.",
      general: "Trust the process of life and remain open to the lessons it brings.",
      luckyNumber: Math.floor(Math.random() * 99) + 1,
      luckyColor: ['Purple', 'Gold', 'Blue', 'Green', 'Red'][Math.floor(Math.random() * 5)]
    };
  }

  private getFallbackNumerologyReading(): string {
    return "Your life path number reveals important insights about your journey. Trust in your unique gifts and the path that unfolds before you.";
  }

  private parseHoroscopeResponse(content: string) {
    // Simple parsing - in production, you'd want more sophisticated parsing
    const sections = content.split(/\n\n/);
    return {
      career: sections[0] || "Career opportunities are on the horizon.",
      love: sections[1] || "Love and relationships bring joy and fulfillment.",
      health: sections[2] || "Your health and well-being are in good standing.",
      finance: sections[3] || "Financial stability and growth are within reach.",
      general: sections[4] || "Trust in the journey ahead.",
      luckyNumber: Math.floor(Math.random() * 99) + 1,
      luckyColor: ['Purple', 'Gold', 'Blue', 'Green', 'Red'][Math.floor(Math.random() * 5)]
    };
  }
}

// Export singleton instance
export const aiService = new AIService({
  // OpenAI bağlantısı kaldırıldı
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    model: process.env.ANTHROPIC_MODEL || 'claude-3-sonnet-20240229'
  },
  google: {
    apiKey: process.env.GOOGLE_AI_API_KEY || '',
    model: process.env.GOOGLE_AI_MODEL || 'gemini-pro'
  }
});

export default aiService;
