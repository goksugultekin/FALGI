import type { ZodiacSign } from '../types';

// Zodiac sign image mappings
export const zodiacImages: Record<ZodiacSign, string> = {
  Aries: 'https://i.imgur.com/placeholder-aries.jpg', // Placeholder - need actual image
  Taurus: 'https://i.imgur.com/placeholder-taurus.jpg', // Placeholder - need actual image
  Gemini: 'https://i.imgur.com/placeholder-gemini.jpg', // Placeholder - need actual image
  Cancer: 'https://i.imgur.com/placeholder-cancer.jpg', // Placeholder - need actual image
  Leo: 'https://i.imgur.com/riMoWCC.jpg', // Leo zodiac sign image
  Virgo: 'https://i.imgur.com/placeholder-virgo.jpg', // Placeholder - need actual image
  Libra: 'https://i.imgur.com/placeholder-libra.jpg', // Placeholder - need actual image
  Scorpio: 'https://i.imgur.com/placeholder-scorpio.jpg', // Placeholder - need actual image
  Sagittarius: 'https://i.imgur.com/placeholder-sagittarius.jpg', // Placeholder - need actual image
  Capricorn: 'https://i.imgur.com/placeholder-capricorn.jpg', // Placeholder - need actual image
  Aquarius: 'https://i.imgur.com/placeholder-aquarius.jpg', // Placeholder - need actual image
  Pisces: 'https://i.imgur.com/placeholder-pisces.jpg', // Placeholder - need actual image
};

// Function to get zodiac sign image
export const getZodiacImage = (zodiacSign: ZodiacSign): string => {
  return zodiacImages[zodiacSign] || zodiacImages.Leo; // Default to Leo if not found
};

// Function to get zodiac sign emoji
export const getZodiacEmoji = (zodiacSign: ZodiacSign): string => {
  const emojis: Record<ZodiacSign, string> = {
    Aries: '♈',
    Taurus: '♉',
    Gemini: '♊',
    Cancer: '♋',
    Leo: '♌',
    Virgo: '♍',
    Libra: '♎',
    Scorpio: '♏',
    Sagittarius: '♐',
    Capricorn: '♑',
    Aquarius: '♒',
    Pisces: '♓',
  };
  return emojis[zodiacSign] || '⭐';
};
