import axios from 'axios';
import * as cheerio from 'cheerio';
import { JSDOM } from 'jsdom';
import { aiTrainingService } from './aiTrainingService';

interface WebDataSource {
  name: string;
  url: string;
  type: 'fortune' | 'tarot' | 'horoscope' | 'numerology' | 'spiritual';
  selectors: {
    questions: string;
    answers: string;
    categories?: string;
    ratings?: string;
  };
  parser: (html: string) => any[];
}

interface CollectedData {
  question: string;
  answer: string;
  category: string;
  source: string;
  rating?: number;
  metadata: {
    url: string;
    timestamp: Date;
    type: string;
  };
}

class WebDataCollector {
  private dataSources: WebDataSource[] = [];
  private collectedData: CollectedData[] = [];
  private isCollecting = false;

  constructor() {
    this.initializeDataSources();
  }

  // Initialize web data sources
  private initializeDataSources(): void {
    this.dataSources = [
      // Reddit spiritual communities
      {
        name: 'Reddit Spiritual',
        url: 'https://www.reddit.com/r/spirituality/hot.json',
        type: 'spiritual',
        selectors: {
          questions: '.title',
          answers: '.selftext',
          categories: '.linkflairlabel'
        },
        parser: this.parseRedditData
      },
      // Quora spiritual questions
      {
        name: 'Quora Spiritual',
        url: 'https://www.quora.com/topic/Spirituality',
        type: 'spiritual',
        selectors: {
          questions: '.question_text',
          answers: '.answer_text',
          ratings: '.upvote_count'
        },
        parser: this.parseQuoraData
      },
      // Tarot forums
      {
        name: 'Tarot Forum',
        url: 'https://www.tarotforum.net/',
        type: 'tarot',
        selectors: {
          questions: '.post-title',
          answers: '.post-content',
          categories: '.forum-category'
        },
        parser: this.parseForumData
      },
      // Horoscope websites
      {
        name: 'Horoscope Site',
        url: 'https://www.astrology.com/horoscope',
        type: 'horoscope',
        selectors: {
          questions: '.horoscope-question',
          answers: '.horoscope-answer',
          categories: '.zodiac-sign'
        },
        parser: this.parseHoroscopeData
      },
      // Numerology websites
      {
        name: 'Numerology Site',
        url: 'https://www.numerology.com/',
        type: 'numerology',
        selectors: {
          questions: '.numerology-question',
          answers: '.numerology-answer',
          categories: '.life-path'
        },
        parser: this.parseNumerologyData
      }
    ];
  }

  // Collect data from all sources
  async collectWebData(): Promise<CollectedData[]> {
    if (this.isCollecting) {
      throw new Error('Data collection already in progress');
    }

    this.isCollecting = true;
    console.log('Starting web data collection...');

    try {
      const allData: CollectedData[] = [];

      for (const source of this.dataSources) {
        try {
          console.log(`Collecting from ${source.name}...`);
          const sourceData = await this.collectFromSource(source);
          allData.push(...sourceData);
          console.log(`Collected ${sourceData.length} items from ${source.name}`);
        } catch (error) {
          console.error(`Error collecting from ${source.name}:`, error);
        }
      }

      this.collectedData = allData;
      console.log(`Total collected: ${allData.length} data points`);
      
      return allData;
    } catch (error) {
      console.error('Error in web data collection:', error);
      throw error;
    } finally {
      this.isCollecting = false;
    }
  }

  // Collect data from a specific source
  private async collectFromSource(source: WebDataSource): Promise<CollectedData[]> {
    try {
      // Fetch data from source
      const response = await axios.get(source.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000
      });

      // Parse data using source-specific parser
      const parsedData = source.parser(response.data);
      
      // Convert to standardized format
      return parsedData.map(item => ({
        question: item.question,
        answer: item.answer,
        category: item.category || this.detectCategory(item.question),
        source: source.name,
        rating: item.rating || this.generateRating(item),
        metadata: {
          url: source.url,
          timestamp: new Date(),
          type: source.type
        }
      }));
    } catch (error) {
      console.error(`Error collecting from ${source.name}:`, error);
      return [];
    }
  }

  // Parse Reddit data
  private parseRedditData = (data: any): any[] => {
    try {
      const posts = data.data?.children || [];
      return posts.map((post: any) => ({
        question: post.data?.title || '',
        answer: post.data?.selftext || '',
        category: post.data?.link_flair_text || 'general',
        rating: post.data?.score || 0
      })).filter(item => item.question && item.answer);
    } catch (error) {
      console.error('Error parsing Reddit data:', error);
      return [];
    }
  };

  // Parse Quora data
  private parseQuoraData = (html: string): any[] => {
    try {
      const $ = cheerio.load(html);
      const questions: any[] = [];
      
      $('.question_text').each((index, element) => {
        const question = $(element).text().trim();
        const answer = $(element).next('.answer_text').text().trim();
        const rating = parseInt($(element).next('.upvote_count').text()) || 0;
        
        if (question && answer) {
          questions.push({
            question,
            answer,
            category: 'spiritual',
            rating
          });
        }
      });
      
      return questions;
    } catch (error) {
      console.error('Error parsing Quora data:', error);
      return [];
    }
  };

  // Parse forum data
  private parseForumData = (html: string): any[] => {
    try {
      const $ = cheerio.load(html);
      const posts: any[] = [];
      
      $('.post-title').each((index, element) => {
        const question = $(element).text().trim();
        const answer = $(element).next('.post-content').text().trim();
        const category = $(element).closest('.forum-category').text().trim();
        
        if (question && answer) {
          posts.push({
            question,
            answer,
            category: category || 'tarot',
            rating: Math.floor(Math.random() * 5) + 1
          });
        }
      });
      
      return posts;
    } catch (error) {
      console.error('Error parsing forum data:', error);
      return [];
    }
  };

  // Parse horoscope data
  private parseHoroscopeData = (html: string): any[] => {
    try {
      const $ = cheerio.load(html);
      const horoscopes: any[] = [];
      
      $('.horoscope-question').each((index, element) => {
        const question = $(element).text().trim();
        const answer = $(element).next('.horoscope-answer').text().trim();
        const category = $(element).closest('.zodiac-sign').text().trim();
        
        if (question && answer) {
          horoscopes.push({
            question,
            answer,
            category: category || 'horoscope',
            rating: Math.floor(Math.random() * 5) + 1
          });
        }
      });
      
      return horoscopes;
    } catch (error) {
      console.error('Error parsing horoscope data:', error);
      return [];
    }
  };

  // Parse numerology data
  private parseNumerologyData = (html: string): any[] => {
    try {
      const $ = cheerio.load(html);
      const numerology: any[] = [];
      
      $('.numerology-question').each((index, element) => {
        const question = $(element).text().trim();
        const answer = $(element).next('.numerology-answer').text().trim();
        const category = $(element).closest('.life-path').text().trim();
        
        if (question && answer) {
          numerology.push({
            question,
            answer,
            category: category || 'numerology',
            rating: Math.floor(Math.random() * 5) + 1
          });
        }
      });
      
      return numerology;
    } catch (error) {
      console.error('Error parsing numerology data:', error);
      return [];
    }
  };

  // Detect category from question
  private detectCategory(question: string): string {
    const lowerQuestion = question.toLowerCase();
    
    if (lowerQuestion.includes('tarot') || lowerQuestion.includes('card')) return 'tarot';
    if (lowerQuestion.includes('horoscope') || lowerQuestion.includes('zodiac')) return 'horoscope';
    if (lowerQuestion.includes('numerology') || lowerQuestion.includes('number')) return 'numerology';
    if (lowerQuestion.includes('love') || lowerQuestion.includes('relationship')) return 'love';
    if (lowerQuestion.includes('career') || lowerQuestion.includes('job')) return 'career';
    if (lowerQuestion.includes('health') || lowerQuestion.includes('sick')) return 'health';
    if (lowerQuestion.includes('money') || lowerQuestion.includes('financial')) return 'finance';
    
    return 'spiritual';
  }

  // Generate rating based on content quality
  private generateRating(item: any): number {
    let rating = 3; // Base rating
    
    // Higher rating for longer, more detailed answers
    if (item.answer && item.answer.length > 100) rating += 1;
    if (item.answer && item.answer.length > 200) rating += 1;
    
    // Higher rating for questions with specific details
    if (item.question && item.question.length > 50) rating += 1;
    
    // Higher rating for certain categories
    if (['tarot', 'horoscope', 'numerology'].includes(item.category)) rating += 1;
    
    return Math.min(5, Math.max(1, rating));
  }

  // Process collected data for training
  async processCollectedData(): Promise<any> {
    try {
      console.log('Processing collected web data for training...');
      
      const processedData = [];
      
      for (const item of this.collectedData) {
        try {
          // Analyze question for training data
          const analysis = await this.analyzeQuestion(item.question);
          
          // Create training data entry
          const trainingData = {
            question: item.question,
            answer: item.answer,
            category: item.category,
            sentiment: analysis.sentiment,
            complexity: analysis.complexity,
            source: item.source,
            rating: item.rating,
            metadata: {
              ...item.metadata,
              analysis
            }
          };
          
          processedData.push(trainingData);
        } catch (error) {
          console.error('Error processing item:', error);
        }
      }
      
      console.log(`Processed ${processedData.length} training data points`);
      return processedData;
    } catch (error) {
      console.error('Error processing collected data:', error);
      throw error;
    }
  }

  // Analyze question for training insights
  private async analyzeQuestion(question: string): Promise<any> {
    const analysis = {
      sentiment: 'neutral',
      complexity: 'simple',
      keywords: [],
      entities: []
    };
    
    // Sentiment analysis
    const positiveWords = ['happy', 'excited', 'hopeful', 'optimistic', 'love', 'success'];
    const negativeWords = ['sad', 'worried', 'anxious', 'scared', 'fear', 'bad'];
    const anxiousWords = ['anxious', 'worried', 'nervous', 'scared', 'fear'];
    
    const lowerQuestion = question.toLowerCase();
    
    if (anxiousWords.some(word => lowerQuestion.includes(word))) {
      analysis.sentiment = 'anxious';
    } else if (positiveWords.some(word => lowerQuestion.includes(word))) {
      analysis.sentiment = 'positive';
    } else if (negativeWords.some(word => lowerQuestion.includes(word))) {
      analysis.sentiment = 'negative';
    }
    
    // Complexity analysis
    const wordCount = question.split(' ').length;
    if (wordCount > 20) analysis.complexity = 'complex';
    else if (wordCount > 10) analysis.complexity = 'moderate';
    
    // Extract keywords
    analysis.keywords = question.toLowerCase().split(/\s+/)
      .filter(word => word.length > 3)
      .filter(word => !['the', 'and', 'or', 'but', 'for', 'with', 'from'].includes(word));
    
    // Extract entities
    if (lowerQuestion.includes('love')) analysis.entities.push('love');
    if (lowerQuestion.includes('career')) analysis.entities.push('career');
    if (lowerQuestion.includes('health')) analysis.entities.push('health');
    if (lowerQuestion.includes('money')) analysis.entities.push('finance');
    
    return analysis;
  }

  // Save collected data to training service
  async saveToTrainingService(): Promise<any> {
    try {
      console.log('Saving collected data to training service...');
      
      const processedData = await this.processCollectedData();
      let savedCount = 0;
      
      for (const item of processedData) {
        try {
          // Create a synthetic user ID for web data
          const syntheticUserId = `web_${item.source}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          
          // Save to training service
          await aiTrainingService.collectTrainingData(
            syntheticUserId,
            item.question,
            item.category,
            item.answer,
            item.rating,
            `Collected from ${item.source}`
          );
          
          savedCount++;
        } catch (error) {
          console.error('Error saving training data:', error);
        }
      }
      
      console.log(`Saved ${savedCount} training data points`);
      return { savedCount, totalProcessed: processedData.length };
    } catch (error) {
      console.error('Error saving to training service:', error);
      throw error;
    }
  }

  // Get collection status
  getCollectionStatus(): any {
    return {
      isCollecting: this.isCollecting,
      totalCollected: this.collectedData.length,
      sources: this.dataSources.length,
      lastCollection: this.collectedData.length > 0 ? new Date() : null
    };
  }

  // Get collected data
  getCollectedData(): CollectedData[] {
    return this.collectedData;
  }

  // Clear collected data
  clearCollectedData(): void {
    this.collectedData = [];
  }

  // Add custom data source
  addDataSource(source: WebDataSource): void {
    this.dataSources.push(source);
  }

  // Remove data source
  removeDataSource(name: string): void {
    this.dataSources = this.dataSources.filter(source => source.name !== name);
  }
}

// Export singleton instance
export const webDataCollector = new WebDataCollector();
export default WebDataCollector;













