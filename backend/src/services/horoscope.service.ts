export type ZodiacSign = 
  | 'Aries' | 'Taurus' | 'Gemini' | 'Cancer' 
  | 'Leo' | 'Virgo' | 'Libra' | 'Scorpio' 
  | 'Sagittarius' | 'Capricorn' | 'Aquarius' | 'Pisces';

const horoscopeTemplates = {
  career: [
    'Professional opportunities are on the horizon. Stay alert to new possibilities.',
    'Your hard work is about to pay off in unexpected ways.',
    'A mentor or colleague will provide valuable guidance this week.',
    'Creative solutions will help you overcome workplace challenges.',
    'Focus on collaboration rather than competition for best results.',
  ],
  love: [
    'Romance is in the air. Open your heart to new connections.',
    'Existing relationships deepen through honest communication.',
    'Self-love is your superpower right now. Nurture yourself first.',
    'A surprise encounter may spark new romantic possibilities.',
    'Patience and understanding strengthen your bonds with loved ones.',
  ],
  health: [
    'Listen to your body\'s signals. Rest when needed.',
    'Physical activity brings mental clarity and emotional balance.',
    'A holistic approach to wellness serves you well now.',
    'Stress management should be a priority this week.',
    'Small, consistent healthy habits create lasting positive change.',
  ],
  finance: [
    'Financial stability comes through careful planning and patience.',
    'An unexpected opportunity for income may present itself.',
    'Review your budget and adjust spending habits mindfully.',
    'Long-term investments deserve your attention now.',
    'Generosity balanced with wisdom brings abundance.',
  ],
  general: [
    'Trust your intuition. It\'s guiding you correctly.',
    'Change is bringing you closer to your true path.',
    'The universe is conspiring in your favor. Stay positive.',
    'Inner strength helps you navigate current challenges.',
    'Your authentic self is your greatest asset right now.',
  ],
};

const zodiacTraits = {
  Aries: 'energetic and bold',
  Taurus: 'grounded and determined',
  Gemini: 'versatile and communicative',
  Cancer: 'intuitive and nurturing',
  Leo: 'confident and generous',
  Virgo: 'analytical and practical',
  Libra: 'harmonious and diplomatic',
  Scorpio: 'passionate and transformative',
  Sagittarius: 'adventurous and optimistic',
  Capricorn: 'ambitious and disciplined',
  Aquarius: 'innovative and independent',
  Pisces: 'empathetic and creative',
};

const getRandomElement = <T>(array: T[]): T => {
  return array[Math.floor(Math.random() * array.length)];
};

export const generateHoroscope = (zodiacSign: ZodiacSign, period: 'daily' | 'weekly' | 'monthly' = 'daily') => {
  const trait = zodiacTraits[zodiacSign];
  
  const horoscope = {
    zodiacSign,
    period,
    trait,
    career: getRandomElement(horoscopeTemplates.career),
    love: getRandomElement(horoscopeTemplates.love),
    health: getRandomElement(horoscopeTemplates.health),
    finance: getRandomElement(horoscopeTemplates.finance),
    general: getRandomElement(horoscopeTemplates.general),
    luckyNumber: Math.floor(Math.random() * 99) + 1,
    luckyColor: getRandomElement(['Purple', 'Gold', 'Blue', 'Green', 'Red', 'Silver', 'Orange', 'Pink']),
    date: new Date().toISOString(),
  };

  return horoscope;
};

export const getZodiacSignFromDate = (birthDate: Date): ZodiacSign => {
  const month = birthDate.getMonth() + 1; // 1-12
  const day = birthDate.getDate(); // 1-31

  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'Aries';
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'Taurus';
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 'Gemini';
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 'Cancer';
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'Leo';
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'Virgo';
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'Libra';
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'Scorpio';
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'Sagittarius';
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'Capricorn';
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'Aquarius';
  return 'Pisces';
};

