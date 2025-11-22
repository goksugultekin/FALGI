import { useState } from 'react';
import { fortuneAPI } from '../../services/api';
import type { Horoscope, ZodiacSign } from '../../types/index';
import { useAuth } from '../../contexts/AuthContext';
import { aiService } from '../../config/ai';

const zodiacSigns: ZodiacSign[] = [
  'Aries', 'Taurus', 'Gemini', 'Cancer',
  'Leo', 'Virgo', 'Libra', 'Scorpio',
  'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

export default function HoroscopePage() {
  const { user } = useAuth();
  const [selectedSign, setSelectedSign] = useState<ZodiacSign>(
    user?.zodiacSign || 'Aries'
  );
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [horoscope, setHoroscope] = useState<Horoscope | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGetHoroscope = async () => {
    setLoading(true);
    setError('');

    // Add loading delay for better UX
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      // Try to get AI Fortune Teller horoscope if API key is available
      let aiHoroscope = null;
      try {
        // Use AI Fortune Teller for enhanced mystical horoscope
        const aiContent = await aiService.generateAIFortuneTellerReading(
          `Please provide a detailed ${period} horoscope reading for ${selectedSign} zodiac sign. Include insights about career, love, health, finance, and spiritual guidance.`,
          undefined
        );
        // Parse AI response and create horoscope object
        aiHoroscope = parseAIHoroscope(aiContent, selectedSign, period);
      } catch (aiError) {
        console.log('AI Fortune Teller not available, trying regular horoscope AI');
        try {
          const aiContent = await aiService.generateHoroscope(selectedSign, period);
          aiHoroscope = parseAIHoroscope(aiContent, selectedSign, period);
        } catch (secondError) {
          console.log('AI service not available, using mock horoscope');
          // Fallback to mock horoscope
          aiHoroscope = generateMockHoroscope(selectedSign, period);
        }
      }
      
      setHoroscope(aiHoroscope);
    } catch (err: any) {
      setError('Failed to get horoscope');
    } finally {
      setLoading(false);
    }
  };

  // Parse AI horoscope response
  const parseAIHoroscope = (aiContent: string, sign: ZodiacSign, period: 'daily' | 'weekly' | 'monthly'): Horoscope => {
    // Try to extract structured data from AI response
    // This is a simple parser - in production, you might want more sophisticated parsing
    const lines = aiContent.split('\n').filter(line => line.trim());
    
    // Default values
    let career = 'The stars suggest focusing on your professional growth and new opportunities.';
    let love = 'Your relationships are highlighted during this period.';
    let health = 'Pay attention to your well-being and maintain balance.';
    let finance = 'Financial decisions should be made with careful consideration.';
    let general = aiContent; // Use the full AI response as general guidance
    let luckyNumber = Math.floor(Math.random() * 100) + 1;
    let luckyColor = ['Gold', 'Silver', 'Blue', 'Purple', 'Green'][Math.floor(Math.random() * 5)];

    // Try to extract specific sections (basic parsing)
    const careerMatch = aiContent.match(/career[:\s]+([^.]+)/i);
    const loveMatch = aiContent.match(/love[:\s]+([^.]+)/i);
    const healthMatch = aiContent.match(/health[:\s]+([^.]+)/i);
    const financeMatch = aiContent.match(/finance[:\s]+([^.]+)/i);
    const numberMatch = aiContent.match(/lucky number[:\s]+(\d+)/i);
    const colorMatch = aiContent.match(/lucky color[:\s]+([^.]+)/i);

    if (careerMatch) career = careerMatch[1].trim();
    if (loveMatch) love = loveMatch[1].trim();
    if (healthMatch) health = healthMatch[1].trim();
    if (financeMatch) finance = financeMatch[1].trim();
    if (numberMatch) luckyNumber = parseInt(numberMatch[1]);
    if (colorMatch) luckyColor = colorMatch[1].trim();

    return {
      zodiacSign: sign,
      period,
      trait: 'mystical and intuitive',
      career,
      love,
      health,
      finance,
      general,
      luckyNumber,
      luckyColor,
      date: new Date().toISOString()
    };
  };

  // Mock horoscope generator
  const generateMockHoroscope = (sign: ZodiacSign, period: 'daily' | 'weekly' | 'monthly'): Horoscope => {
    const mockData = {
      daily: {
        trait: 'adventurous and energetic',
        career: 'Today brings new opportunities in your professional life. Trust your instincts and take calculated risks.',
        love: 'Your relationships are highlighted today. Express your feelings openly and listen to your partner.',
        health: 'Focus on maintaining your energy levels. Consider light exercise or meditation.',
        finance: 'Financial decisions made today will be favorable. Trust your judgment.',
        general: 'The stars align in your favor today. Embrace new beginnings and trust the cosmic energy.',
        luckyNumber: Math.floor(Math.random() * 100) + 1,
        luckyColor: ['Gold', 'Silver', 'Blue', 'Purple', 'Green'][Math.floor(Math.random() * 5)]
      },
      weekly: {
        trait: 'creative and intuitive',
        career: 'This week focuses on collaboration and teamwork. Your creative ideas will be well-received.',
        love: 'Communication is key this week. Share your thoughts and feelings with loved ones.',
        health: 'Pay attention to your mental well-being. Consider relaxation techniques.',
        finance: 'A steady approach to finances will yield positive results this week.',
        general: 'The week ahead promises growth and positive changes. Stay open to new possibilities.',
        luckyNumber: Math.floor(Math.random() * 100) + 1,
        luckyColor: ['Red', 'Orange', 'Yellow', 'Pink', 'Turquoise'][Math.floor(Math.random() * 5)]
      },
      monthly: {
        trait: 'ambitious and determined',
        career: 'This month brings significant professional growth. Your hard work will be recognized.',
        love: 'Relationships deepen this month. Focus on building lasting connections.',
        health: 'Overall well-being improves this month. Maintain healthy habits.',
        finance: 'Financial stability increases this month. Consider long-term investments.',
        general: 'A transformative month ahead. Embrace change and trust your journey.',
        luckyNumber: Math.floor(Math.random() * 100) + 1,
        luckyColor: ['Indigo', 'Violet', 'Crimson', 'Emerald', 'Amber'][Math.floor(Math.random() * 5)]
      }
    };

    return {
      zodiacSign: sign,
      period,
      ...mockData[period],
      date: new Date().toISOString()
    };
  };

  return (
    <div className="max-w-4xl mx-auto relative">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating orbs */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-yellow-500/20 rounded-full blur-xl animate-float"></div>
        <div className="absolute top-40 right-16 w-16 h-16 bg-purple-500/20 rounded-full blur-xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 left-20 w-24 h-24 bg-blue-500/20 rounded-full blur-xl animate-float" style={{ animationDelay: '4s' }}></div>
        
        {/* Sparkles */}
        <div className="absolute top-32 right-32 w-2 h-2 bg-yellow-300 rounded-full animate-sparkle"></div>
        <div className="absolute top-60 left-32 w-1 h-1 bg-white rounded-full animate-sparkle" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-40 right-20 w-2 h-2 bg-purple-300 rounded-full animate-sparkle" style={{ animationDelay: '3s' }}></div>
      </div>

      <div className="relative z-10">
        <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-yellow-300 via-purple-300 to-blue-300 bg-clip-text text-transparent font-serif tracking-wide drop-shadow-lg animate-pulse transition-all duration-300">
          ⭐ Horoscope Reading
        </h1>

      <div className="card-glass p-8 mb-6 space-y-6 animate-slide-up">
        {/* Magical glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/0 via-purple-500/0 to-blue-500/0 hover:from-yellow-500/10 hover:via-purple-500/10 hover:to-blue-500/10 transition-all duration-500 rounded-3xl"></div>
        
        <div className="relative z-10">
          <label className="block text-sm font-medium mb-3 text-white">Select Zodiac Sign</label>
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {zodiacSigns.map((sign) => (
              <button
                key={sign}
                onClick={() => setSelectedSign(sign)}
                className={`p-3 rounded-lg border-2 transition-all duration-300 hover:scale-105 transform relative overflow-hidden ${
                  selectedSign === sign
                    ? 'border-blue-500 bg-blue-500/20 text-white shadow-lg'
                    : 'border-white/20 hover:border-white/40 text-gray-300 hover:text-white'
                }`}
              >
                {selectedSign === sign && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>}
                <div className="relative z-10 font-semibold text-sm">{sign}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <label className="block text-sm font-medium mb-3 text-white">Time Period</label>
          <div className="grid grid-cols-3 gap-4">
            {(['daily', 'weekly', 'monthly'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`p-4 rounded-lg border-2 transition-all duration-300 hover:scale-105 transform relative overflow-hidden capitalize ${
                  period === p
                    ? 'border-blue-500 bg-blue-500/20 text-white shadow-lg'
                    : 'border-white/20 hover:border-white/40 text-gray-300 hover:text-white'
                }`}
              >
                {period === p && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>}
                <span className="relative z-10">{p}</span>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <button
          onClick={handleGetHoroscope}
          disabled={loading}
          className="w-full px-6 py-4 bg-blue-600/30 hover:bg-blue-600/50 text-white rounded-xl transition-all duration-300 border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
          <span className="relative z-10 font-semibold">
            {loading ? 'Getting horoscope...' : 'Get Horoscope'}
          </span>
        </button>
      </div>

      {horoscope && (
        <div className="space-y-6">
          <div className="card-glass p-6 text-center">
            <h2 className="text-3xl font-bold mb-2">{horoscope.zodiacSign}</h2>
            <p className="text-purple-300 capitalize">{horoscope.period} Horoscope</p>
            <p className="text-gray-400 mt-2 italic">You are {horoscope.trait}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card-glass p-6">
              <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
                <span>💼</span> Career
              </h3>
              <p className="text-gray-300">{horoscope.career}</p>
            </div>

            <div className="card-glass p-6">
              <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
                <span>❤️</span> Love
              </h3>
              <p className="text-gray-300">{horoscope.love}</p>
            </div>

            <div className="card-glass p-6">
              <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
                <span>🏥</span> Health
              </h3>
              <p className="text-gray-300">{horoscope.health}</p>
            </div>

            <div className="card-glass p-6">
              <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
                <span>💰</span> Finance
              </h3>
              <p className="text-gray-300">{horoscope.finance}</p>
            </div>
          </div>

          <div className="card-glass p-6">
            <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
              <span>✨</span> General Guidance
            </h3>
            <p className="text-gray-300 mb-4">{horoscope.general}</p>
            <div className="flex items-center gap-6 text-sm">
              <div>
                <span className="text-gray-400">Lucky Number: </span>
                <span className="text-purple-300 font-bold">{horoscope.luckyNumber}</span>
              </div>
              <div>
                <span className="text-gray-400">Lucky Color: </span>
                <span className="text-purple-300 font-bold">{horoscope.luckyColor}</span>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

