export interface TarotCard {
  id: number;
  name: string;
  meaning: string;
  reversedMeaning: string;
  suit: string;
  arcana: 'major' | 'minor';
  imageUrl: string;
  description: string;
}

export const tarotDeck: TarotCard[] = [
  // Major Arcana - Using authentic Rider-Waite-Smith images from steve-p.org
  { 
    id: 0, 
    name: 'The Fool', 
    meaning: 'New beginnings, innocence, spontaneity, free spirit', 
    reversedMeaning: 'Recklessness, taken advantage of, inconsideration', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/00-fool.jpg',
    description: 'A young figure stands at the edge of a cliff, carrying a white rose and a small bag, with a loyal dog at their feet. The sun shines brightly, symbolizing new adventures and unlimited potential.'
  },
  { 
    id: 1, 
    name: 'The Magician', 
    meaning: 'Manifestation, resourcefulness, power, inspired action', 
    reversedMeaning: 'Manipulation, poor planning, untapped talents', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/01-magician.jpg',
    description: 'A figure stands confidently with one hand pointing to the sky and the other to the earth, surrounded by the symbols of the four suits. The infinity symbol hovers above their head, representing unlimited potential.'
  },
  { 
    id: 2, 
    name: 'The High Priestess', 
    meaning: 'Intuition, sacred knowledge, divine feminine, subconscious mind', 
    reversedMeaning: 'Secrets, disconnected from intuition, withdrawal', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/02-high-priestess.jpg',
    description: 'A serene figure sits between two pillars, holding a scroll of hidden knowledge. The moon crown represents intuition and the subconscious mind.'
  },
  { 
    id: 3, 
    name: 'The Empress', 
    meaning: 'Femininity, beauty, nature, nurturing, abundance', 
    reversedMeaning: 'Creative block, dependence on others', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/03-empress.jpg',
    description: 'A regal woman sits on a throne amidst a lush garden, symbolizing fertility, creativity, and abundance. A crown of stars and a scepter represent her connection to both the spiritual and earthly realms.'
  },
  { 
    id: 4, 
    name: 'The Emperor', 
    meaning: 'Authority, establishment, structure, father figure', 
    reversedMeaning: 'Domination, excessive control, lack of discipline', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/04-emperor.jpg',
    description: 'A stern figure sits on a stone throne adorned with ram heads, symbolizing authority, control, and leadership. He holds an ankh and an orb, representing his dominion over life and the world.'
  },
  { 
    id: 5, 
    name: 'The Hierophant', 
    meaning: 'Spiritual wisdom, tradition, conformity, institutions', 
    reversedMeaning: 'Personal beliefs, freedom, challenging the status quo', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/05-hierophant.jpg',
    description: 'A religious figure sits on a throne, offering blessings to two acolytes. He represents tradition, spiritual guidance, and conformity to established beliefs and institutions.'
  },
  { 
    id: 6, 
    name: 'The Lovers', 
    meaning: 'Love, harmony, relationships, values alignment', 
    reversedMeaning: 'Self-love, disharmony, imbalance, misalignment', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/06-lovers.jpg',
    description: 'Two figures stand beneath an angel, representing the choice between earthly and divine love. The sun shines above, symbolizing harmony and the importance of making conscious choices.'
  },
  { 
    id: 7, 
    name: 'The Chariot', 
    meaning: 'Control, willpower, success, determination', 
    reversedMeaning: 'Self-discipline, opposition, lack of direction', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/07-chariot.jpg',
    description: 'A triumphant warrior stands in a chariot pulled by two sphinxes, symbolizing control over opposing forces and the drive towards victory through willpower and determination.'
  },
  { 
    id: 8, 
    name: 'Strength', 
    meaning: 'Courage, persuasion, influence, compassion', 
    reversedMeaning: 'Self-doubt, weakness, insecurity', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/08-strength.jpg',
    description: 'A woman gently closes the mouth of a lion, symbolizing inner strength, courage, and the ability to tame primal instincts through compassion and gentle persuasion.'
  },
  { 
    id: 9, 
    name: 'The Hermit', 
    meaning: 'Soul searching, introspection, inner guidance', 
    reversedMeaning: 'Isolation, loneliness, withdrawal', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/09-hermit.jpg',
    description: 'An old man stands alone on a mountain peak, holding a lantern and a staff. He represents introspection, seeking inner wisdom, and guiding others through personal experience.'
  },
  { 
    id: 10, 
    name: 'Wheel of Fortune', 
    meaning: 'Good luck, karma, life cycles, destiny', 
    reversedMeaning: 'Bad luck, resistance to change, breaking cycles', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/10-wheel-of-fortune.jpg',
    description: 'A mystical wheel with various figures and symbols, representing the cycles of life, destiny, and the ever-changing nature of fortune. It signifies turning points and karmic events.'
  },
  { 
    id: 11, 
    name: 'Justice', 
    meaning: 'Justice, fairness, truth, cause and effect', 
    reversedMeaning: 'Unfairness, lack of accountability, dishonesty', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/11-justice.jpg',
    description: 'A robed figure sits holding a sword and scales, symbolizing truth, fairness, and the law. It represents the importance of integrity and accountability in all actions.'
  },
  { 
    id: 12, 
    name: 'The Hanged Man', 
    meaning: 'Pause, surrender, letting go, new perspectives', 
    reversedMeaning: 'Delays, resistance, stalling, indecision', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/12-hanged-man.jpg',
    description: 'A man hangs upside down by one foot, with a serene expression. He represents a period of suspension, sacrifice, and gaining new perspectives by letting go of conventional thinking.'
  },
  { 
    id: 13, 
    name: 'Death', 
    meaning: 'Endings, change, transformation, transition', 
    reversedMeaning: 'Resistance to change, personal transformation', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/13-death.jpg',
    description: 'A skeletal figure on horseback, carrying a banner, rides over fallen figures. It symbolizes profound transformation, the end of an era, and the necessary clearing away for new beginnings.'
  },
  { 
    id: 14, 
    name: 'Temperance', 
    meaning: 'Balance, moderation, patience, purpose', 
    reversedMeaning: 'Imbalance, excess, self-healing, re-alignment', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/14-temperance.jpg',
    description: 'An angel stands with one foot in water and one on land, pouring liquid between two cups. It represents balance, moderation, harmony, and the blending of different aspects of life.'
  },
  { 
    id: 15, 
    name: 'The Devil', 
    meaning: 'Shadow self, attachment, addiction, restriction', 
    reversedMeaning: 'Releasing limiting beliefs, exploring dark thoughts', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/15-devil.jpg',
    description: 'A horned figure sits on a pedestal, with two chained figures below. It symbolizes material attachment, addiction, self-imposed limitations, and the shadow aspects of the self.'
  },
  { 
    id: 16, 
    name: 'The Tower', 
    meaning: 'Sudden change, upheaval, chaos, revelation', 
    reversedMeaning: 'Personal transformation, fear of change, averting disaster', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/16-tower.jpg',
    description: 'A tower is struck by lightning, with figures falling from it. It represents sudden, disruptive change, revelation, and the destruction of old structures to make way for new ones.'
  },
  { 
    id: 17, 
    name: 'The Star', 
    meaning: 'Hope, faith, purpose, renewal, spirituality', 
    reversedMeaning: 'Lack of faith, despair, self-trust, disconnection', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/17-star.jpg',
    description: 'A naked woman kneels by a pool of water under a large star and seven smaller stars, pouring water from two pitchers. It symbolizes hope, inspiration, spiritual connection, and renewal.'
  },
  { 
    id: 18, 
    name: 'The Moon', 
    meaning: 'Illusion, fear, anxiety, subconscious, intuition', 
    reversedMeaning: 'Release of fear, repressed emotion, inner confusion', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/18-moon.jpg',
    description: 'A full moon shines over a path between two towers, with a dog and a wolf howling, and a crayfish emerging from water. It represents intuition, dreams, illusion, and the subconscious mind.'
  },
  { 
    id: 19, 
    name: 'The Sun', 
    meaning: 'Positivity, fun, warmth, success, vitality', 
    reversedMeaning: 'Inner child, feeling down, overly optimistic', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/19-sun.jpg',
    description: 'A naked child rides a white horse under a radiant sun, with sunflowers in the background. It symbolizes joy, vitality, success, optimism, and the pure essence of life.'
  },
  { 
    id: 20, 
    name: 'Judgement', 
    meaning: 'Judgement, rebirth, inner calling, absolution', 
    reversedMeaning: 'Self-doubt, inner critic, ignoring the call', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/20-judgement.jpg',
    description: 'An angel blows a trumpet, and figures rise from graves, symbolizing awakening, rebirth, and a call to self-evaluation and absolution. It represents a major turning point.'
  },
  { 
    id: 21, 
    name: 'The World', 
    meaning: 'Completion, accomplishment, travel, success', 
    reversedMeaning: 'Seeking personal closure, short-cuts, delays', 
    suit: 'Major Arcana', 
    arcana: 'major',
    imageUrl: 'https://steve-p.org/cards/RWSa/21-world.jpg',
    description: 'A dancing figure is surrounded by a wreath, with symbols of the four evangelists in the corners. It represents completion, accomplishment, wholeness, and successful integration of experiences.'
  },
];

export const drawTarotCards = (count: number = 1): Array<TarotCard & { reversed: boolean }> => {
  const shuffled = [...tarotDeck].sort(() => Math.random() - 0.5);
  const drawn = shuffled.slice(0, count);
  
  return drawn.map(card => ({
    ...card,
    reversed: Math.random() > 0.5
  }));
};

export const getTarotReading = (spreadType: '1-card' | '3-card' | 'celtic-cross') => {
  let cards;
  let positions: string[];

  switch (spreadType) {
    case '1-card':
      cards = drawTarotCards(1);
      positions = ['Your Answer'];
      break;
    case '3-card':
      cards = drawTarotCards(3);
      positions = ['Past', 'Present', 'Future'];
      break;
    case 'celtic-cross':
      cards = drawTarotCards(10);
      positions = [
        'Present',
        'Challenge',
        'Past',
        'Future',
        'Above',
        'Below',
        'Advice',
        'External Influences',
        'Hopes and Fears',
        'Outcome'
      ];
      break;
    default:
      cards = drawTarotCards(1);
      positions = ['Your Answer'];
  }

  return {
    spreadType,
    cards: cards.map((card, index) => ({
      ...card,
      position: positions[index]
    }))
  };
};

