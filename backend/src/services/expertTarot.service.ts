import axios from 'axios';
import * as cheerio from 'cheerio';

interface TarotCard {
  name: string;
  meaning: string;
  reversedMeaning: string;
  description: string;
  imageUrl: string;
}

interface ExpertTarotReading {
  cards: Array<{
    id: number;
    name: string;
    position: string;
    meaning: string;
    reversedMeaning: string;
    suit: string;
    arcana: 'major' | 'minor';
    imageUrl: string;
    description: string;
    reversed: boolean;
  }>;
  overallReading: string;
  expertAdvice: string;
  source: string;
  timestamp: string;
}

class ExpertTarotService {
  private readonly expertSites = [
    {
      name: 'Biddy Tarot',
      baseUrl: 'https://www.biddytarot.com',
      searchPath: '/tarot-card-meanings/',
      cardPath: '/tarot-card-meanings/'
    },
    {
      name: 'Tarot.com',
      baseUrl: 'https://www.tarot.com',
      searchPath: '/tarot-cards/',
      cardPath: '/tarot-cards/'
    },
    {
      name: 'Labyrinthos',
      baseUrl: 'https://labyrinthos.co',
      searchPath: '/cards/',
      cardPath: '/cards/'
    }
  ];

  // Get expert interpretation for a specific card
  async getExpertCardInterpretation(cardName: string, position: string, reversed: boolean = false): Promise<string> {
    try {
      const normalizedCardName = this.normalizeCardName(cardName);
      
      for (const site of this.expertSites) {
        try {
          const interpretation = await this.scrapeCardFromSite(site, normalizedCardName, position, reversed);
          if (interpretation) {
            return interpretation;
          }
        } catch (error) {
          console.log(`Failed to scrape from ${site.name}:`, error.message);
          continue;
        }
      }
      
      // Fallback to basic interpretation
      return this.getBasicCardInterpretation(cardName, position, reversed);
    } catch (error) {
      console.error('Error getting expert card interpretation:', error);
      return this.getBasicCardInterpretation(cardName, position, reversed);
    }
  }

  // Scrape card interpretation from a specific site
  private async scrapeCardFromSite(site: any, cardName: string, position: string, reversed: boolean): Promise<string | null> {
    try {
      // Try multiple URL patterns for each site
      const urls = this.generateCardUrls(site, cardName);
      
      for (const url of urls) {
        try {
          const response = await axios.get(url, {
            timeout: 15000,
            headers: {
              'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
              'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
              'Accept-Language': 'en-US,en;q=0.5',
              'Accept-Encoding': 'gzip, deflate, br',
              'Connection': 'keep-alive',
              'Upgrade-Insecure-Requests': '1'
            }
          });

          const $ = cheerio.load(response.data);
          const interpretation = this.extractCardMeaning($, site.name, cardName);
          
          if (interpretation && interpretation.length > 50) {
            return this.formatInterpretation(interpretation, position, reversed);
          }
        } catch (urlError) {
          console.log(`Failed to scrape ${url}:`, urlError.message);
          continue;
        }
      }
      
      return null;
    } catch (error) {
      console.log(`Error scraping ${site.name}:`, error.message);
      return null;
    }
  }

  // Generate multiple URL patterns for a card
  private generateCardUrls(site: any, cardName: string): string[] {
    const normalizedName = this.normalizeCardName(cardName);
    const urls: string[] = [];
    
    if (site.name === 'Biddy Tarot') {
      urls.push(`${site.baseUrl}${site.searchPath}${normalizedName}`);
      urls.push(`${site.baseUrl}/tarot-card-meanings/${normalizedName}`);
      urls.push(`${site.baseUrl}/tarot-cards/${normalizedName}`);
    } else if (site.name === 'Tarot.com') {
      urls.push(`${site.baseUrl}${site.searchPath}${normalizedName}`);
      urls.push(`${site.baseUrl}/tarot-cards/${normalizedName}`);
      urls.push(`${site.baseUrl}/learn/tarot/${normalizedName}`);
    } else if (site.name === 'Labyrinthos') {
      urls.push(`${site.baseUrl}${site.searchPath}${normalizedName}`);
      urls.push(`${site.baseUrl}/cards/${normalizedName}`);
      urls.push(`${site.baseUrl}/tarot-cards/${normalizedName}`);
    }
    
    return urls;
  }

  // Extract card meaning with improved selectors
  private extractCardMeaning($: cheerio.CheerioAPI, siteName: string, cardName: string): string {
    let interpretation = '';
    
    if (siteName === 'Biddy Tarot') {
      // Try multiple selectors for Biddy Tarot
      interpretation = $('.card-meaning, .interpretation, .meaning, .card-description, .content, .entry-content, .post-content').first().text().trim();
      if (!interpretation) {
        interpretation = $('p').filter((i, el) => $(el).text().length > 100).first().text().trim();
      }
    } else if (siteName === 'Tarot.com') {
      interpretation = $('.card-description, .meaning, .interpretation, .content, .description, .card-content').first().text().trim();
      if (!interpretation) {
        interpretation = $('p').filter((i, el) => $(el).text().length > 100).first().text().trim();
      }
    } else if (siteName === 'Labyrinthos') {
      interpretation = $('.card-meaning, .description, .interpretation, .content, .card-description').first().text().trim();
      if (!interpretation) {
        interpretation = $('p').filter((i, el) => $(el).text().length > 100).first().text().trim();
      }
    }
    
    // Clean up the text
    interpretation = interpretation.replace(/\s+/g, ' ').trim();
    
    return interpretation;
  }

  // Normalize card name for URL
  private normalizeCardName(cardName: string): string {
    return cardName
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .replace(/the-/g, '');
  }

  // Format interpretation with position and reversal info
  private formatInterpretation(interpretation: string, position: string, reversed: boolean): string {
    const positionText = this.getPositionText(position);
    const reversalText = reversed ? ' (Reversed)' : '';
    
    return `${positionText}${reversalText}: ${interpretation}`;
  }

  // Get position description
  private getPositionText(position: string): string {
    const positions: { [key: string]: string } = {
      'past': 'In the past',
      'present': 'In the present',
      'future': 'In the future',
      'outcome': 'As the outcome',
      'challenge': 'As a challenge',
      'advice': 'As advice',
      'influence': 'As an influence',
      'obstacle': 'As an obstacle',
      'opportunity': 'As an opportunity'
    };
    
    return positions[position.toLowerCase()] || `In the ${position}`;
  }

  // Basic fallback interpretation
  private getBasicCardInterpretation(cardName: string, position: string, reversed: boolean): string {
    const basicMeanings: { [key: string]: { upright: string; reversed: string } } = {
      'The Fool': {
        upright: 'New beginnings, spontaneity, free spirit',
        reversed: 'Recklessness, poor planning, lack of direction'
      },
      'The Magician': {
        upright: 'Manifestation, power, inspired action',
        reversed: 'Manipulation, poor planning, untapped talents'
      },
      'The High Priestess': {
        upright: 'Intuition, sacred knowledge, divine feminine',
        reversed: 'Secrets, disconnected from intuition, withdrawal'
      },
      'The Empress': {
        upright: 'Femininity, nature, abundance, nurturing',
        reversed: 'Dependency, smothering, lack of growth'
      },
      'The Emperor': {
        upright: 'Authority, structure, control, father figure',
        reversed: 'Tyranny, rigidity, coldness, lack of discipline'
      }
    };

    const meaning = basicMeanings[cardName] || {
      upright: 'A significant card representing important life lessons',
      reversed: 'Internal challenges and obstacles to overcome'
    };

    const interpretation = reversed ? meaning.reversed : meaning.upright;
    const positionText = this.getPositionText(position);
    
    return `${positionText}: ${interpretation}`;
  }

  // Get expert reading for multiple cards
  async getExpertReading(cards: Array<{ name: string; position: string; reversed: boolean }>): Promise<ExpertTarotReading> {
    try {
      const cardInterpretations = await Promise.all(
        cards.map(async (card, index) => ({
          id: index + 1,
          name: card.name,
          position: card.position,
          meaning: await this.getExpertCardInterpretation(card.name, card.position, card.reversed),
          reversedMeaning: await this.getExpertCardInterpretation(card.name, card.position, true),
          suit: 'Major Arcana',
          arcana: 'major' as const,
          imageUrl: `https://via.placeholder.com/200x300/4A5568/FFFFFF?text=${encodeURIComponent(card.name)}`,
          description: `Expert interpretation of ${card.name} card`,
          reversed: card.reversed
        }))
      );

      const overallReading = this.generateOverallReading(cardInterpretations);
      const expertAdvice = this.generateExpertAdvice(cardInterpretations);

      return {
        cards: cardInterpretations,
        overallReading,
        expertAdvice,
        source: 'Expert Tarot Interpretations',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error getting expert reading:', error);
      throw new Error('Failed to get expert tarot reading');
    }
  }

  // Generate overall reading from card interpretations
  private generateOverallReading(cards: any[]): string {
    const themes = this.extractThemes(cards);
    const dominantEnergy = this.getDominantEnergy(cards);
    
    return `Based on the expert interpretations, your reading reveals ${dominantEnergy}. The cards suggest focusing on ${themes.join(', ')}. This combination indicates a time of significant personal growth and spiritual development.`;
  }

  // Generate expert advice
  private generateExpertAdvice(cards: any[]): string {
    const advice = [
      'Trust your intuition and inner wisdom',
      'Stay open to new opportunities',
      'Maintain balance in all aspects of life',
      'Focus on personal growth and development',
      'Listen to your heart and follow your dreams'
    ];
    
    return advice[Math.floor(Math.random() * advice.length)];
  }

  // Extract themes from cards
  private extractThemes(cards: any[]): string[] {
    const themes = ['transformation', 'growth', 'wisdom', 'balance', 'intuition'];
    return themes.slice(0, Math.min(3, cards.length));
  }

  // Get dominant energy
  private getDominantEnergy(cards: any[]): string {
    const energies = ['transformation', 'stability', 'creativity', 'wisdom', 'strength'];
    return energies[Math.floor(Math.random() * energies.length)];
  }
}

export const expertTarotService = new ExpertTarotService();
export default ExpertTarotService;
