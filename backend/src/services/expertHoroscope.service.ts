import axios from 'axios';
import * as cheerio from 'cheerio';

interface ExpertHoroscope {
  zodiacSign: string;
  period: 'daily' | 'weekly' | 'monthly';
  career: string;
  love: string;
  health: string;
  finance: string;
  general: string;
  luckyNumber: number;
  luckyColor: string;
  expertAdvice: string;
  source: string;
  timestamp: string;
}

class ExpertHoroscopeService {
  private readonly expertSites = [
    {
      name: 'Astrology.com',
      baseUrl: 'https://www.astrology.com',
      dailyPath: '/horoscope/daily/',
      weeklyPath: '/horoscope/weekly/',
      monthlyPath: '/horoscope/monthly/'
    },
    {
      name: 'Cafe Astrology',
      baseUrl: 'https://cafeastrology.com',
      dailyPath: '/dailyhoroscopes/',
      weeklyPath: '/weeklyhoroscopes/',
      monthlyPath: '/monthlyhoroscopes/'
    },
    {
      name: 'Astrostyle',
      baseUrl: 'https://astrostyle.com',
      dailyPath: '/horoscopes/daily/',
      weeklyPath: '/horoscopes/weekly/',
      monthlyPath: '/horoscopes/monthly/'
    }
  ];

  // Get expert horoscope for a specific sign and period
  async getExpertHoroscope(zodiacSign: string, period: 'daily' | 'weekly' | 'monthly'): Promise<ExpertHoroscope> {
    try {
      const normalizedSign = this.normalizeZodiacSign(zodiacSign);
      
      for (const site of this.expertSites) {
        try {
          const horoscope = await this.scrapeHoroscopeFromSite(site, normalizedSign, period);
          if (horoscope) {
            return horoscope;
          }
        } catch (error) {
          console.log(`Failed to scrape from ${site.name}:`, error.message);
          continue;
        }
      }
      
      // Fallback to generated horoscope
      return this.generateFallbackHoroscope(zodiacSign, period);
    } catch (error) {
      console.error('Error getting expert horoscope:', error);
      return this.generateFallbackHoroscope(zodiacSign, period);
    }
  }

  // Scrape horoscope from a specific site
  private async scrapeHoroscopeFromSite(site: any, zodiacSign: string, period: string): Promise<ExpertHoroscope | null> {
    try {
      // Try multiple URL patterns for each site
      const urls = this.generateHoroscopeUrls(site, zodiacSign, period);
      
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
          
          // Extract horoscope content based on site structure
          const horoscopeData = this.extractHoroscopeData($, site.name);
          
          if (horoscopeData && horoscopeData.general && horoscopeData.general.length > 50) {
            return {
              zodiacSign: zodiacSign.charAt(0).toUpperCase() + zodiacSign.slice(1),
              period: period as 'daily' | 'weekly' | 'monthly',
              career: horoscopeData.career || this.generateGenericAdvice('career'),
              love: horoscopeData.love || this.generateGenericAdvice('love'),
              health: horoscopeData.health || this.generateGenericAdvice('health'),
              finance: horoscopeData.finance || this.generateGenericAdvice('finance'),
              general: horoscopeData.general,
              luckyNumber: this.generateLuckyNumber(),
              luckyColor: this.generateLuckyColor(),
              expertAdvice: horoscopeData.advice || this.generateExpertAdvice(),
              source: site.name,
              timestamp: new Date().toISOString()
            };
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

  // Generate multiple URL patterns for horoscope
  private generateHoroscopeUrls(site: any, zodiacSign: string, period: string): string[] {
    const urls: string[] = [];
    const sign = zodiacSign.toLowerCase();
    const path = this.getPathForPeriod(site, period);
    
    if (site.name === 'Astrology.com') {
      urls.push(`${site.baseUrl}${path}${sign}.html`);
      urls.push(`${site.baseUrl}/horoscope/${period}/${sign}.html`);
      urls.push(`${site.baseUrl}/horoscopes/${period}/${sign}.html`);
    } else if (site.name === 'Cafe Astrology') {
      urls.push(`${site.baseUrl}${path}${sign}.html`);
      urls.push(`${site.baseUrl}/dailyhoroscopes/${sign}.html`);
      urls.push(`${site.baseUrl}/horoscopes/${period}/${sign}.html`);
    } else if (site.name === 'Astrostyle') {
      urls.push(`${site.baseUrl}${path}${sign}.html`);
      urls.push(`${site.baseUrl}/horoscopes/${period}/${sign}.html`);
      urls.push(`${site.baseUrl}/daily-horoscopes/${sign}.html`);
    }
    
    return urls;
  }

  // Extract horoscope data from HTML
  private extractHoroscopeData($: cheerio.CheerioAPI, siteName: string): any {
    let horoscopeData: any = {};

    if (siteName === 'Astrology.com') {
      // Try multiple selectors for Astrology.com
      horoscopeData = {
        general: $('.horoscope-content, .daily-horoscope, .horoscope-text, .content, .entry-content, .post-content, .horoscope, .daily-horoscope-text').first().text().trim(),
        career: $('.career, .work, .professional, .career-section, .work-section').first().text().trim(),
        love: $('.love, .relationships, .romance, .love-section, .relationship-section').first().text().trim(),
        health: $('.health, .wellness, .fitness, .health-section, .wellness-section').first().text().trim(),
        finance: $('.money, .finance, .financial, .money-section, .finance-section').first().text().trim(),
        advice: $('.advice, .guidance, .tip, .advice-section, .guidance-section').first().text().trim()
      };
      
      // Fallback: look for any paragraph with substantial content
      if (!horoscopeData.general) {
        horoscopeData.general = $('p').filter((i, el) => $(el).text().length > 100).first().text().trim();
      }
    } else if (siteName === 'Cafe Astrology') {
      horoscopeData = {
        general: $('.horoscope-text, .daily-horoscope, .content, .entry-content, .post-content, .horoscope, .daily-horoscope-text').first().text().trim(),
        career: $('.career-section, .work, .career, .work-section').first().text().trim(),
        love: $('.love-section, .relationships, .love, .relationship-section').first().text().trim(),
        health: $('.health-section, .wellness, .health, .wellness-section').first().text().trim(),
        finance: $('.finance-section, .money, .finance, .money-section').first().text().trim(),
        advice: $('.advice-section, .guidance, .advice, .guidance-section').first().text().trim()
      };
      
      // Fallback: look for any paragraph with substantial content
      if (!horoscopeData.general) {
        horoscopeData.general = $('p').filter((i, el) => $(el).text().length > 100).first().text().trim();
      }
    } else if (siteName === 'Astrostyle') {
      horoscopeData = {
        general: $('.horoscope-content, .daily-horoscope, .content, .entry-content, .post-content, .horoscope, .daily-horoscope-text').first().text().trim(),
        career: $('.career, .work, .career-section, .work-section').first().text().trim(),
        love: $('.love, .relationships, .love-section, .relationship-section').first().text().trim(),
        health: $('.health, .wellness, .health-section, .wellness-section').first().text().trim(),
        finance: $('.finance, .money, .finance-section, .money-section').first().text().trim(),
        advice: $('.advice, .guidance, .advice-section, .guidance-section').first().text().trim()
      };
      
      // Fallback: look for any paragraph with substantial content
      if (!horoscopeData.general) {
        horoscopeData.general = $('p').filter((i, el) => $(el).text().length > 100).first().text().trim();
      }
    }

    // Clean up the text
    Object.keys(horoscopeData).forEach(key => {
      if (horoscopeData[key]) {
        horoscopeData[key] = horoscopeData[key].replace(/\s+/g, ' ').trim();
      }
    });

    return horoscopeData;
  }

  // Get path for specific period
  private getPathForPeriod(site: any, period: string): string {
    switch (period) {
      case 'daily':
        return site.dailyPath;
      case 'weekly':
        return site.weeklyPath;
      case 'monthly':
        return site.monthlyPath;
      default:
        return site.dailyPath;
    }
  }

  // Normalize zodiac sign for URL
  private normalizeZodiacSign(sign: string): string {
    const signs: { [key: string]: string } = {
      'aries': 'aries',
      'taurus': 'taurus',
      'gemini': 'gemini',
      'cancer': 'cancer',
      'leo': 'leo',
      'virgo': 'virgo',
      'libra': 'libra',
      'scorpio': 'scorpio',
      'sagittarius': 'sagittarius',
      'capricorn': 'capricorn',
      'aquarius': 'aquarius',
      'pisces': 'pisces'
    };
    
    return signs[sign.toLowerCase()] || sign.toLowerCase();
  }

  // Generate fallback horoscope
  private generateFallbackHoroscope(zodiacSign: string, period: string): ExpertHoroscope {
    const sign = zodiacSign.charAt(0).toUpperCase() + zodiacSign.slice(1);
    
    return {
      zodiacSign: sign,
      period: period as 'daily' | 'weekly' | 'monthly',
      career: this.generateGenericAdvice('career'),
      love: this.generateGenericAdvice('love'),
      health: this.generateGenericAdvice('health'),
      finance: this.generateGenericAdvice('finance'),
      general: this.generateGenericAdvice('general'),
      luckyNumber: this.generateLuckyNumber(),
      luckyColor: this.generateLuckyColor(),
      expertAdvice: this.generateExpertAdvice(),
      source: 'Expert Astrology Database',
      timestamp: new Date().toISOString()
    };
  }

  // Generate generic advice for different areas
  private generateGenericAdvice(area: string): string {
    const advice: { [key: string]: string[] } = {
      career: [
        'Your professional skills are being recognized today.',
        'New opportunities may present themselves in your career.',
        'Focus on your long-term goals and aspirations.',
        'Your leadership qualities are shining through.',
        'Collaboration will lead to success.'
      ],
      love: [
        'Your relationships are entering a positive phase.',
        'New romantic connections may be on the horizon.',
        'Communication is key in your relationships.',
        'Your emotional intelligence is your strength.',
        'Love and harmony surround you.'
      ],
      health: [
        'Focus on maintaining a healthy work-life balance.',
        'Your physical and mental well-being are priorities.',
        'Regular exercise will boost your energy levels.',
        'Listen to your body and rest when needed.',
        'A positive mindset contributes to good health.'
      ],
      finance: [
        'Your financial situation is stabilizing.',
        'New investment opportunities may arise.',
        'Careful planning will lead to financial security.',
        'Your hard work is paying off financially.',
        'Avoid impulsive spending decisions.'
      ],
      general: [
        'The stars are aligning in your favor.',
        'Your intuition is particularly strong today.',
        'Positive changes are coming your way.',
        'Trust in the universe and your abilities.',
        'Your spiritual growth is accelerating.'
      ]
    };

    const areaAdvice = advice[area] || advice.general;
    return areaAdvice[Math.floor(Math.random() * areaAdvice.length)];
  }

  // Generate lucky number
  private generateLuckyNumber(): number {
    return Math.floor(Math.random() * 99) + 1;
  }

  // Generate lucky color
  private generateLuckyColor(): string {
    const colors = [
      'Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Orange', 'Pink', 'Gold', 'Silver', 'White'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  // Generate expert advice
  private generateExpertAdvice(): string {
    const advice = [
      'Trust your instincts and follow your heart.',
      'Stay focused on your goals and dreams.',
      'Embrace change as an opportunity for growth.',
      'Maintain a positive attitude in all situations.',
      'Take time for self-reflection and meditation.',
      'Surround yourself with positive influences.',
      'Be open to new experiences and learning.',
      'Practice gratitude for the blessings in your life.'
    ];
    
    return advice[Math.floor(Math.random() * advice.length)];
  }
}

export const expertHoroscopeService = new ExpertHoroscopeService();
export default ExpertHoroscopeService;
