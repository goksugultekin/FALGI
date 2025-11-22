import { useState } from 'react';
import { fortuneAPI } from '../../services/api';
import type { NumerologyResult } from '../../types/index';
import { useAuth } from '../../contexts/AuthContext';
import { aiService } from '../../config/ai';

export default function NumerologyPage() {
  const { user } = useAuth();
  const [birthDate, setBirthDate] = useState(user?.birthDate || '');
  const [result, setResult] = useState<NumerologyResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCalculate = async () => {
    if (!birthDate) {
      setError('Please enter your birth date');
      return;
    }

    setLoading(true);
    setError('');

    // Add loading delay for better UX
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      // Calculate life path number first
      const lifePathNumber = calculateLifePathNumber(birthDate);
      
      // Try to get AI Fortune Teller numerology reading if API key is available
      let aiResult = null;
      try {
        // Use AI Fortune Teller for enhanced mystical numerology
        const aiContent = await aiService.generateAIFortuneTellerReading(
          `Please provide a detailed numerology reading for life path number ${lifePathNumber} (calculated from birth date: ${birthDate}). Include insights about personality traits, life purpose, challenges, opportunities, and spiritual guidance.`,
          birthDate
        );
        // Parse AI response and create numerology result
        aiResult = parseAINumerology(aiContent, lifePathNumber, birthDate);
      } catch (aiError) {
        console.log('AI Fortune Teller not available, trying regular numerology AI');
        try {
          const aiContent = await aiService.generateNumerologyReading(lifePathNumber, birthDate);
          aiResult = parseAINumerology(aiContent, lifePathNumber, birthDate);
        } catch (secondError) {
          console.log('AI service not available, using mock numerology');
          // Fallback to mock numerology
          aiResult = generateMockNumerology(birthDate);
        }
      }
      
      setResult(aiResult);
    } catch (err: any) {
      setError('Failed to calculate numerology');
    } finally {
      setLoading(false);
    }
  };

  // Calculate life path number
  const calculateLifePathNumber = (birthDate: string): number => {
    const date = new Date(birthDate);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    
    const yearSum = year.toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);
    const monthSum = month.toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);
    const daySum = day.toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);
    
    let lifePathNumber = yearSum + monthSum + daySum;
    while (lifePathNumber > 9 && lifePathNumber !== 11 && lifePathNumber !== 22) {
      lifePathNumber = lifePathNumber.toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);
    }
    
    return lifePathNumber;
  };

  // Parse AI numerology response
  const parseAINumerology = (aiContent: string, lifePathNumber: number, birthDate: string): NumerologyResult => {
    // Try to extract structured data from AI response
    const titleMatch = aiContent.match(/(?:title|name)[:\s]+([^.]+)/i);
    const descriptionMatch = aiContent.match(/(?:description|meaning)[:\s]+([^.]+)/i);
    const traitsMatch = aiContent.match(/(?:traits|characteristics)[:\s]+([^.]+)/i);

    const title = titleMatch ? titleMatch[1].trim() : `Life Path Number ${lifePathNumber}`;
    const description = descriptionMatch ? descriptionMatch[1].trim() : aiContent;
    const traits = traitsMatch ? traitsMatch[1].split(',').map(t => t.trim()) : ['Mystical', 'Intuitive', 'Spiritual'];

    const date = new Date(birthDate);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    
    const yearSum = year.toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);
    const monthSum = month.toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);
    const daySum = day.toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);

    return {
      lifePathNumber,
      title,
      description,
      traits,
      calculation: {
        year: yearSum,
        month: monthSum,
        day: daySum
      },
      timestamp: new Date().toISOString()
    };
  };

  // Mock numerology generator
  const generateMockNumerology = (birthDate: string): NumerologyResult => {
    const date = new Date(birthDate);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    
    // Calculate life path number
    const yearSum = year.toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);
    const monthSum = month.toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);
    const daySum = day.toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);
    
    let lifePathNumber = yearSum + monthSum + daySum;
    while (lifePathNumber > 9 && lifePathNumber !== 11 && lifePathNumber !== 22) {
      lifePathNumber = lifePathNumber.toString().split('').reduce((sum, digit) => sum + parseInt(digit), 0);
    }

    const numerologyData = {
      1: { title: "The Leader", description: "You are a natural-born leader with strong determination and independence.", traits: ["Independent", "Ambitious", "Creative", "Confident"] },
      2: { title: "The Diplomat", description: "You are cooperative, intuitive, and excel at bringing harmony to relationships.", traits: ["Cooperative", "Intuitive", "Patient", "Diplomatic"] },
      3: { title: "The Communicator", description: "You are creative, expressive, and have a natural gift for communication.", traits: ["Creative", "Expressive", "Optimistic", "Social"] },
      4: { title: "The Builder", description: "You are practical, organized, and excel at creating solid foundations.", traits: ["Practical", "Organized", "Reliable", "Hardworking"] },
      5: { title: "The Adventurer", description: "You are freedom-loving, adventurous, and embrace change and new experiences.", traits: ["Adventurous", "Freedom-loving", "Versatile", "Curious"] },
      6: { title: "The Nurturer", description: "You are caring, responsible, and excel at taking care of others.", traits: ["Caring", "Responsible", "Loving", "Protective"] },
      7: { title: "The Seeker", description: "You are spiritual, analytical, and seek deeper meaning in life.", traits: ["Spiritual", "Analytical", "Introspective", "Mysterious"] },
      8: { title: "The Achiever", description: "You are ambitious, material-focused, and excel at achieving success.", traits: ["Ambitious", "Material-focused", "Powerful", "Successful"] },
      9: { title: "The Humanitarian", description: "You are compassionate, generous, and dedicated to helping humanity.", traits: ["Compassionate", "Generous", "Idealistic", "Universal"] },
      11: { title: "The Intuitive", description: "You are highly intuitive, spiritual, and have a strong connection to higher consciousness.", traits: ["Intuitive", "Spiritual", "Inspirational", "Visionary"] },
      22: { title: "The Master Builder", description: "You are a master builder with the ability to manifest large-scale projects.", traits: ["Master Builder", "Practical", "Visionary", "Manifesting"] }
    };

    const data = numerologyData[lifePathNumber as keyof typeof numerologyData] || numerologyData[1];

    return {
      lifePathNumber,
      title: data.title,
      description: data.description,
      traits: data.traits,
      calculation: {
        year: yearSum,
        month: monthSum,
        day: daySum
      },
      timestamp: new Date().toISOString()
    };
  };

  const resetCalculation = () => {
    setResult(null);
  };

  return (
    <div className="max-w-3xl mx-auto relative">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating orbs */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-purple-500/20 rounded-full blur-xl animate-float"></div>
        <div className="absolute top-40 right-16 w-16 h-16 bg-pink-500/20 rounded-full blur-xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 left-20 w-24 h-24 bg-indigo-500/20 rounded-full blur-xl animate-float" style={{ animationDelay: '4s' }}></div>
        
        {/* Sparkles */}
        <div className="absolute top-32 right-32 w-2 h-2 bg-purple-300 rounded-full animate-sparkle"></div>
        <div className="absolute top-60 left-32 w-1 h-1 bg-white rounded-full animate-sparkle" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-40 right-20 w-2 h-2 bg-pink-300 rounded-full animate-sparkle" style={{ animationDelay: '3s' }}></div>
      </div>

      <div className="relative z-10">
        <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-300 bg-clip-text text-transparent font-serif tracking-wide drop-shadow-lg animate-pulse transition-all duration-300">
          🔢 Numerology Calculator
        </h1>

        {!result ? (
          <div className="card-glass p-8 space-y-6 animate-slide-up">
            {/* Magical glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-pink-500/0 to-indigo-500/0 hover:from-purple-500/10 hover:via-pink-500/10 hover:to-indigo-500/10 transition-all duration-500 rounded-3xl"></div>
            <div className="relative z-10">
              <div className="text-center mb-6">
                <div className="text-7xl mb-4">✨🔢✨</div>
                <p className="text-gray-300">
                  Discover your life path number and unlock the secrets of your destiny
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-white">
                  Enter Your Birth Date
                </label>
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white transition-all duration-300 hover:border-white/40"
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <button
                onClick={handleCalculate}
                disabled={loading}
                className="w-full px-6 py-4 bg-blue-600/30 hover:bg-blue-600/50 text-white rounded-xl transition-all duration-300 border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                <span className="relative z-10 font-semibold">
                  {loading ? 'Calculating...' : 'Calculate My Life Path Number'}
                </span>
              </button>

              <div className="border-t border-white/20 pt-6 mt-6">
                <h3 className="text-lg font-semibold mb-3 text-white">What is a Life Path Number?</h3>
                <p className="text-gray-300 text-sm">
                  Your Life Path Number is the most important number in your numerology chart.
                  It's calculated from your birth date and reveals your life's purpose, natural
                  talents, and the path you're meant to follow.
                </p>
              </div>
            </div>
          </div>
      ) : (
        <div className="space-y-6">
          <div className="card-glass p-8 text-center bg-gradient-to-br from-purple-500/20 to-pink-500/20">
            <div className="text-6xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {result.lifePathNumber}
            </div>
            <h2 className="text-3xl font-bold mb-2">{result.title}</h2>
            <p className="text-gray-300 text-lg">{result.description}</p>
          </div>

          <div className="card-glass p-6">
            <h3 className="text-xl font-semibold mb-4">Your Key Traits</h3>
            <div className="flex flex-wrap gap-3">
              {result.traits.map((trait, index) => (
                <span
                  key={index}
                  className="px-4 py-2 bg-purple-500/20 border border-purple-500/40 rounded-full text-sm"
                >
                  {trait}
                </span>
              ))}
            </div>
          </div>

          <div className="card-glass p-6">
            <h3 className="text-xl font-semibold mb-4">Calculation Breakdown</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold text-purple-400">
                  {result.calculation.year}
                </div>
                <div className="text-sm text-gray-400 mt-1">Year</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-purple-400">
                  {result.calculation.month}
                </div>
                <div className="text-sm text-gray-400 mt-1">Month</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-purple-400">
                  {result.calculation.day}
                </div>
                <div className="text-sm text-gray-400 mt-1">Day</div>
              </div>
            </div>
            <p className="text-center text-sm text-gray-400 mt-4">
              Sum: {result.calculation.year} + {result.calculation.month} +{' '}
              {result.calculation.day} = {result.lifePathNumber}
            </p>
          </div>

          <button onClick={resetCalculation} className="w-full px-6 py-4 bg-gray-600/30 hover:bg-gray-600/50 text-white rounded-xl transition-all duration-300 border border-gray-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
            <span className="relative z-10 font-semibold">Calculate for Another Date</span>
          </button>
        </div>
      )}
      </div>
    </div>
  );
}

