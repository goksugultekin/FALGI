export interface User {
  id: string;
  name: string;
  email: string;
  zodiacSign?: ZodiacSign;
  birthDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type ZodiacSign =
  | 'Aries'
  | 'Taurus'
  | 'Gemini'
  | 'Cancer'
  | 'Leo'
  | 'Virgo'
  | 'Libra'
  | 'Scorpio'
  | 'Sagittarius'
  | 'Capricorn'
  | 'Aquarius'
  | 'Pisces';

export interface AuthResponse {
  token: string;
  user: User;
  message: string;
}

export interface TarotCard {
  id: number;
  name: string;
  meaning: string;
  reversedMeaning: string;
  suit: string;
  arcana: 'major' | 'minor';
  reversed: boolean;
  position?: string;
  imageUrl: string;
  description: string;
}

export interface TarotReading {
  spreadType: '1-card' | '3-card' | 'celtic-cross';
  cards: TarotCard[];
}

export interface Horoscope {
  zodiacSign: ZodiacSign;
  period: 'daily' | 'weekly' | 'monthly';
  trait: string;
  career: string;
  love: string;
  health: string;
  finance: string;
  general: string;
  luckyNumber: number;
  luckyColor: string;
  date: string;
}

export interface Magic8BallResult {
  question: string;
  answer: string;
  category: 'affirmative' | 'nonCommittal' | 'negative';
  timestamp: string;
}

export interface FortuneCookie {
  fortune: string;
  luckyNumbers: number[];
  timestamp: string;
}

export interface NumerologyResult {
  lifePathNumber: number;
  title: string;
  description: string;
  traits: string[];
  calculation: {
    year: number;
    month: number;
    day: number;
  };
}

export interface Reading {
  _id: string;
  userId: string;
  type: 'tarot' | 'horoscope' | 'magic8ball' | 'fortunecookie' | 'numerology';
  question?: string;
  result: any;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReadingHistory {
  readings: Reading[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

