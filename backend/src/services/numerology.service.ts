const lifePathMeanings: Record<number, { title: string; description: string; traits: string[] }> = {
  1: {
    title: 'The Leader',
    description: 'You are a natural-born leader with strong willpower and determination. Independence and innovation drive you forward.',
    traits: ['Independent', 'Ambitious', 'Innovative', 'Strong-willed', 'Courageous'],
  },
  2: {
    title: 'The Peacemaker',
    description: 'You are diplomatic, sensitive, and cooperative. You excel at bringing people together and creating harmony.',
    traits: ['Diplomatic', 'Cooperative', 'Sensitive', 'Intuitive', 'Peaceful'],
  },
  3: {
    title: 'The Creative',
    description: 'You are expressive, creative, and optimistic. Your joy and enthusiasm inspire others around you.',
    traits: ['Creative', 'Expressive', 'Optimistic', 'Social', 'Artistic'],
  },
  4: {
    title: 'The Builder',
    description: 'You are practical, organized, and dependable. You build solid foundations and value stability and security.',
    traits: ['Practical', 'Organized', 'Loyal', 'Hardworking', 'Disciplined'],
  },
  5: {
    title: 'The Freedom Seeker',
    description: 'You are adventurous, versatile, and freedom-loving. Change and variety energize you.',
    traits: ['Adventurous', 'Versatile', 'Free-spirited', 'Dynamic', 'Curious'],
  },
  6: {
    title: 'The Nurturer',
    description: 'You are caring, responsible, and nurturing. Family and community are central to your life.',
    traits: ['Nurturing', 'Responsible', 'Protective', 'Compassionate', 'Balanced'],
  },
  7: {
    title: 'The Seeker',
    description: 'You are analytical, spiritual, and introspective. You seek truth and deeper understanding.',
    traits: ['Analytical', 'Spiritual', 'Introspective', 'Wise', 'Mysterious'],
  },
  8: {
    title: 'The Powerhouse',
    description: 'You are ambitious, confident, and goal-oriented. Material success and achievement drive you.',
    traits: ['Ambitious', 'Confident', 'Authoritative', 'Strategic', 'Successful'],
  },
  9: {
    title: 'The Humanitarian',
    description: 'You are compassionate, idealistic, and generous. You seek to make the world a better place.',
    traits: ['Compassionate', 'Idealistic', 'Generous', 'Selfless', 'Wise'],
  },
  11: {
    title: 'The Illuminator (Master Number)',
    description: 'You are a spiritual messenger with heightened intuition and inspiration. You illuminate the path for others.',
    traits: ['Intuitive', 'Inspiring', 'Visionary', 'Spiritual', 'Charismatic'],
  },
  22: {
    title: 'The Master Builder',
    description: 'You have the power to turn dreams into reality on a grand scale. You can achieve the impossible.',
    traits: ['Visionary', 'Practical', 'Transformative', 'Powerful', 'Disciplined'],
  },
  33: {
    title: 'The Master Teacher',
    description: 'You are devoted to uplifting humanity through compassion, blessing, and healing.',
    traits: ['Compassionate', 'Nurturing', 'Devoted', 'Inspiring', 'Selfless'],
  },
};

const reduceToSingleDigit = (num: number): number => {
  // Handle master numbers
  if (num === 11 || num === 22 || num === 33) return num;
  
  if (num < 10) return num;
  
  const sum = num.toString().split('').reduce((acc, digit) => acc + parseInt(digit), 0);
  return reduceToSingleDigit(sum);
};

export const calculateLifePathNumber = (birthDate: Date) => {
  const year = birthDate.getFullYear();
  const month = birthDate.getMonth() + 1;
  const day = birthDate.getDate();
  
  // Reduce each component
  const reducedYear = reduceToSingleDigit(year);
  const reducedMonth = reduceToSingleDigit(month);
  const reducedDay = reduceToSingleDigit(day);
  
  // Sum and reduce again
  const lifePathNumber = reduceToSingleDigit(reducedYear + reducedMonth + reducedDay);
  
  return {
    lifePathNumber,
    ...lifePathMeanings[lifePathNumber],
    calculation: {
      year: reducedYear,
      month: reducedMonth,
      day: reducedDay,
    },
  };
};

export const calculateNameNumber = (fullName: string) => {
  const letterValues: Record<string, number> = {
    A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, I: 9,
    J: 1, K: 2, L: 3, M: 4, N: 5, O: 6, P: 7, Q: 8, R: 9,
    S: 1, T: 2, U: 3, V: 4, W: 5, X: 6, Y: 7, Z: 8,
  };
  
  const cleanName = fullName.toUpperCase().replace(/[^A-Z]/g, '');
  const sum = cleanName.split('').reduce((acc, letter) => acc + (letterValues[letter] || 0), 0);
  const nameNumber = reduceToSingleDigit(sum);
  
  return {
    nameNumber,
    name: fullName,
  };
};

