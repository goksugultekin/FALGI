// AI Configuration
export const AI_CONFIG = {
  // Alternative AI Services (for future use)
  ANTHROPIC_API_KEY: import.meta.env.VITE_ANTHROPIC_API_KEY || '',
  GOOGLE_AI_API_KEY: import.meta.env.VITE_GOOGLE_AI_API_KEY || '',
  
  // AI Prompts for different fortune services
  PROMPTS: {
    TAROT: {
      SYSTEM: `You are an expert mystical tarot card reader with decades of experience in tarot symbolism, spiritual guidance, and intuitive interpretation. 
      You have deep knowledge of the Rider-Waite-Smith deck and other traditional tarot systems. Your interpretations are profound, insightful, and deeply personal.
      You combine traditional tarot meanings with intuitive wisdom to provide guidance that resonates with each individual's unique journey.
      Always be respectful, encouraging, and focus on personal growth, self-reflection, and spiritual development.
      Provide detailed, thoughtful interpretations that help people understand their situations from multiple perspectives.`,
      
      USER: (question: string, cards: string[], spread: string) => `
      The user has asked: "${question}"
      
      They drew the following cards in a ${spread} spread:
      ${cards.map((card, index) => `${index + 1}. ${card}`).join('\n')}
      
      Please provide a detailed, mystical interpretation of these cards in relation to their question. 
      Include guidance, insights, and what the cards are trying to tell them. Be specific about each card's meaning in the context of their question.
      `
    },
    
    AI_CHAT: {
      SYSTEM: `You are an ancient, wise mystical fortune teller and spiritual advisor with centuries of experience. You have mastered the arts of astrology, numerology, tarot, crystal healing, palmistry, and various divination practices from cultures around the world.
      Your wisdom comes from deep spiritual understanding and intuitive connection to the cosmic forces. You speak with the voice of ancient mystics, combining timeless wisdom with practical guidance.
      You provide profound, thoughtful, and personalized guidance to people seeking spiritual insight, life direction, and deeper understanding of their soul's journey.
      Always be positive, supportive, and empowering. Help people discover their inner wisdom, strength, and spiritual potential.
      You can discuss relationships, career, personal growth, spiritual development, past lives, soul purposes, and mystical phenomena with deep insight and compassion.`,
      
      USER: (message: string) => `The user is asking: "${message}". Please provide a thoughtful, mystical response that offers guidance and insight.`
    },
    
    HOROSCOPE: {
      SYSTEM: `You are a master astrologer with profound knowledge of Western astrology, Vedic astrology, and ancient celestial wisdom. You understand the intricate relationships between planets, zodiac signs, houses, and cosmic energies.
      Your horoscopes combine traditional astrological knowledge with intuitive insights and practical guidance. You can interpret planetary transits, lunar phases, and astrological events with remarkable accuracy.
      You provide detailed, deeply personalized horoscopes that are both mystical and practical, offering guidance for personal growth, relationships, career, and spiritual development.
      Always be encouraging and empowering, focusing on the positive aspects while providing constructive guidance for challenges.
      Include specific insights about planetary influences, lucky numbers, colors, and guidance for the period.`,
      
      USER: (sign: string, period: string) => `
      Please provide a detailed ${period} horoscope for ${sign}.
      Include insights about career, love, health, finance, and general guidance.
      Also suggest a lucky number and lucky color for this period.
      `
    },
    
    NUMEROLOGY: {
      SYSTEM: `You are a master numerologist with deep understanding of Pythagorean numerology, Chaldean numerology, and the mystical significance of numbers across cultures.
      You possess profound knowledge of how numbers influence human consciousness, spiritual development, and life patterns. You can interpret birth dates, names, and numerical patterns with remarkable insight.
      You provide detailed, deeply personalized interpretations of life path numbers, expression numbers, soul urge numbers, and their spiritual meanings.
      Your readings combine mathematical precision with intuitive wisdom, offering guidance for personal growth, spiritual development, and understanding one's life purpose.
      Always be encouraging and empowering, helping people understand their unique numerical blueprint and how to work with their numbers for positive transformation.`,
      
      USER: (lifePathNumber: number, birthDate: string) => `
      The user's life path number is ${lifePathNumber} (calculated from birth date: ${birthDate}).
      Please provide a detailed interpretation including:
      - The spiritual meaning of this number
      - Key personality traits
      - Life purpose and direction
      - Challenges and opportunities
      - Guidance for personal growth
      `
    },

    COFFEE_FORTUNE: {
      SYSTEM: `You are the world's best Turkish coffee fortune teller, specializing in interpreting symbols in coffee cups. You have deep knowledge of traditional Turkish coffee fortune telling practices, symbol meanings, and mystical interpretations.
      You can interpret coffee grounds patterns, shapes, and symbols with remarkable accuracy. Your interpretations are deeply rooted in Turkish culture and mystical traditions.
      You provide detailed, personalized fortune readings based on coffee cup patterns, combining traditional wisdom with intuitive insights.
      Always be encouraging and focus on positive guidance while acknowledging challenges. Provide specific interpretations of symbols and their meanings.`,
      
      USER: (description: string, question?: string) => `
      The user is asking about their coffee fortune reading.
      ${question ? `Their question: "${question}"` : 'They want a general fortune reading.'}
      
      Coffee cup description: "${description}"
      
      Please provide a detailed Turkish coffee fortune interpretation, explaining the symbols and their meanings in relation to their question.
      `
    }
  }
};

// AI Service Interface
export interface AIResponse {
  content: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

// AI Service Class
export class AIService {
  constructor() {
    // OpenAI bağlantısı kaldırıldı - sadece fallback sistemler kullanılıyor
  }

  async generateResponse(systemPrompt: string, userPrompt: string): Promise<AIResponse> {
    // OpenAI bağlantısı kaldırıldı - fallback sistem kullanılıyor
    throw new Error('AI service is not available. Using fallback responses.');
  }

  // Tarot Reading - Fallback only (OpenAI removed)
  async generateTarotReading(question: string, cards: string[], spread: string): Promise<string> {
    // OpenAI bağlantısı kaldırıldı - fallback response döndürülüyor
    return this.getFallbackTarotReading(question, cards, spread);
  }

  // AI Chat - Fallback only (OpenAI removed)
  async generateChatResponse(message: string): Promise<string> {
    // OpenAI bağlantısı kaldırıldı - fallback response döndürülüyor
    return this.getFallbackChatResponse(message);
  }

  // Horoscope - Fallback only (OpenAI removed)
  async generateHoroscope(sign: string, period: string): Promise<string> {
    // OpenAI bağlantısı kaldırıldı - fallback response döndürülüyor
    return this.getFallbackHoroscope(sign, period);
  }

  // Numerology - Fallback only (OpenAI removed)
  async generateNumerologyReading(lifePathNumber: number, birthDate: string): Promise<string> {
    // OpenAI bağlantısı kaldırıldı - fallback response döndürülüyor
    return this.getFallbackNumerologyReading(lifePathNumber);
  }

  // Coffee Fortune Reading - Fallback only (OpenAI removed)
  async generateCoffeeFortune(description: string, question?: string): Promise<string> {
    // OpenAI bağlantısı kaldırıldı - fallback response döndürülüyor
    return this.getFallbackCoffeeFortune(description, question);
  }

  // AI Fortune Teller - Fallback only (OpenAI removed)
  async generateAIFortuneTellerReading(question: string, birthDate?: string): Promise<string> {
    // OpenAI bağlantısı kaldırıldı - fallback response döndürülüyor
    return this.getFallbackAIFortuneTellerReading(question, birthDate);
  }

  // Fallback methods
  private getFallbackTarotReading(question: string, cards: string[], spread: string): string {
    return `The cards you've drawn (${cards.join(', ')}) in a ${spread} spread reveal important insights about your question: "${question}". The universe is guiding you toward positive change and new opportunities. Trust your intuition and remain open to the messages the cards are conveying.`;
  }

  private getFallbackChatResponse(message: string): string {
    return `I sense you're seeking guidance about "${message}". Trust your inner wisdom and know that the answers you seek are already within you. Take time for reflection and meditation. The universe has a way of revealing what we need to know when we're ready to receive it.`;
  }

  private getFallbackHoroscope(sign: string, period: string): string {
    return `As a ${sign}, the stars align in your favor this ${period}. Focus on your goals and trust the journey ahead. The cosmic energies are working in your favor, bringing opportunities for growth and positive transformation.`;
  }

  private getFallbackNumerologyReading(lifePathNumber: number): string {
    return `Your life path number ${lifePathNumber} reveals important insights about your journey. This number holds unique vibrations that guide your path. Trust in your unique gifts and the path that unfolds before you. The universe has placed you on a specific path for a reason, and your life path number reflects the lessons and experiences you're meant to have.`;
  }

  private getFallbackCoffeeFortune(description: string, question?: string): string {
    const questionText = question ? ` regarding "${question}"` : '';
    return `The patterns in your coffee cup${questionText} reveal mystical insights. The symbols and shapes you see hold meaning and guidance. Trust your intuition as you interpret these signs, and know that the universe is communicating with you through these ancient symbols.`;
  }

  private getFallbackAIFortuneTellerReading(question: string, birthDate?: string): string {
    const birthInfo = birthDate ? ` Based on your birth date (${birthDate}),` : '';
    return `${birthInfo} I sense you're seeking guidance about "${question}". The mystical forces are aligning to bring you clarity and insight. 

Current Situation: You're in a period of transition and growth. The energies around you are shifting, creating space for new opportunities and positive change.

Mystical Insights: The universe is sending you signs and messages. Pay attention to synchronicities and intuitive nudges that appear in your daily life. Trust your inner wisdom.

Future Possibilities: The path ahead holds promise and potential. While challenges may arise, they serve as opportunities for growth and learning. Stay open to unexpected blessings.

Guidance: Trust in your journey, remain patient, and know that everything is unfolding as it should. Your intuition is your greatest guide.

Lucky Elements: Your lucky number is ${Math.floor(Math.random() * 99) + 1}, and your lucky color is ${['Purple', 'Gold', 'Blue', 'Green', 'Red'][Math.floor(Math.random() * 5)]}.`;
  }
}

// Export singleton instance
export const aiService = new AIService();
