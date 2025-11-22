import { useState } from 'react';
import { fortuneAPI } from '../../services/api';
import type { FortuneCookie } from '../../types/index';
import { aiService } from '../../config/ai';

export default function FortuneCookiePage() {
  const [fortune, setFortune] = useState<FortuneCookie | null>(null);
  const [loading, setLoading] = useState(false);
  const [cracking, setCracking] = useState(false);
  const [error, setError] = useState('');

  const handleCrackCookie = async () => {
    setCracking(true);
    setError('');

    // Animation delay
    setTimeout(async () => {
      setLoading(true);
    try {
      // Try to get AI Fortune Teller fortune cookie reading
      let mockFortune = null;
      try {
        // Use AI Fortune Teller for enhanced mystical fortune
        const aiContent = await aiService.generateAIFortuneTellerReading(
          'Please provide a detailed fortune cookie reading with mystical insights, guidance, and wisdom. Include lucky numbers and spiritual advice.',
          undefined
        );
        // Parse AI response and create fortune cookie object
        mockFortune = parseAIFortuneCookie(aiContent);
      } catch (aiError) {
        console.log('AI Fortune Teller not available, trying regular fortune AI');
        try {
          const aiContent = await aiService.generateCoffeeFortune('fortune cookie reading', 'general guidance');
          mockFortune = parseAIFortuneCookie(aiContent);
        } catch (secondError) {
          console.log('AI service not available, using mock fortune');
          // Fallback to mock fortune
          mockFortune = generateMockFortune();
        }
      }
      
      setFortune(mockFortune);
      setCracking(false);
    } catch (err: any) {
      setError('Failed to get fortune');
      setCracking(false);
    } finally {
      setLoading(false);
    }
    }, 1000);
  };

  // Mock fortune cookie generator
  const generateMockFortune = (): FortuneCookie => {
    const fortunes = [
      "Your creativity will lead to great success in the coming days.",
      "A new opportunity will present itself when you least expect it.",
      "Trust your intuition - it will guide you to the right path.",
      "Good fortune comes to those who are patient and persistent.",
      "Your positive energy will attract wonderful people into your life.",
      "The best way to predict the future is to create it yourself.",
      "Your kindness will be returned to you tenfold.",
      "Success is not final, failure is not fatal: it is the courage to continue that counts."
    ];

    const luckyNumbers = Array.from({ length: 6 }, () => Math.floor(Math.random() * 100) + 1);

    return {
      fortune: fortunes[Math.floor(Math.random() * fortunes.length)],
      luckyNumbers,
      timestamp: new Date().toISOString()
    };
  };

  // Parse AI fortune cookie response
  const parseAIFortuneCookie = (aiContent: string): FortuneCookie => {
    // Try to extract fortune text and lucky numbers from AI response
    const fortuneText = aiContent.length > 100 ? aiContent.substring(0, 300) + '...' : aiContent;
    
    // Extract lucky numbers if mentioned
    const numberMatches = aiContent.match(/\b(\d{1,2})\b/g);
    const luckyNumbers = numberMatches ? 
      Array.from(new Set(numberMatches.slice(0, 6).map(Number))).slice(0, 6) :
      Array.from({ length: 6 }, () => Math.floor(Math.random() * 100) + 1);

    return {
      fortune: fortuneText,
      luckyNumbers,
      timestamp: new Date().toISOString()
    };
  };

  const resetFortune = () => {
    setFortune(null);
  };

  return (
    <div className="max-w-2xl mx-auto relative">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating orbs */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-orange-500/20 rounded-full blur-xl animate-float"></div>
        <div className="absolute top-40 right-16 w-16 h-16 bg-yellow-500/20 rounded-full blur-xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 left-20 w-24 h-24 bg-amber-500/20 rounded-full blur-xl animate-float" style={{ animationDelay: '4s' }}></div>
        
        {/* Sparkles */}
        <div className="absolute top-32 right-32 w-2 h-2 bg-yellow-300 rounded-full animate-sparkle"></div>
        <div className="absolute top-60 left-32 w-1 h-1 bg-white rounded-full animate-sparkle" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-40 right-20 w-2 h-2 bg-orange-300 rounded-full animate-sparkle" style={{ animationDelay: '3s' }}></div>
      </div>

      <div className="relative z-10">
        <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-orange-300 via-yellow-300 to-amber-300 bg-clip-text text-transparent font-serif tracking-wide drop-shadow-lg animate-pulse transition-all duration-300">
          🥠 Fortune Cookie
        </h1>

        <div className="card-glass p-8 space-y-6 animate-slide-up">
          {/* Magical glow effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-yellow-500/0 to-amber-500/0 hover:from-orange-500/10 hover:via-yellow-500/10 hover:to-amber-500/10 transition-all duration-500 rounded-3xl"></div>
          <div className="relative z-10">
            <div className="text-center mb-8">
              <div
                className={`inline-block text-9xl ${
                  cracking ? 'animate-bounce' : 'animate-float'
                } transition-all`}
              >
                🥠
              </div>
            </div>

            {!fortune ? (
              <>
                <div className="text-center">
                  <p className="text-gray-300 mb-6">
                    Click the button below to crack open your fortune cookie and reveal your destiny!
                  </p>
                </div>

                {error && (
                  <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleCrackCookie}
                  disabled={loading || cracking}
                  className="w-full px-6 py-4 bg-blue-600/30 hover:bg-blue-600/50 text-white rounded-xl transition-all duration-300 border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                  <span className="relative z-10 font-semibold">
                    {cracking ? 'Cracking...' : loading ? 'Revealing...' : 'Crack Open Fortune Cookie'}
                  </span>
                </button>
              </>
            ) : (
          <div className="space-y-6">
            <div className="card-glass p-8 bg-gradient-to-br from-orange-500/10 to-yellow-500/10 border-2 border-orange-500/30">
              <div className="text-center mb-4">
                <span className="text-5xl">📜</span>
              </div>
              <p className="text-xl text-center font-medium text-gray-100 italic leading-relaxed">
                "{fortune.fortune}"
              </p>
            </div>

            <div className="card-glass p-6">
              <h3 className="text-lg font-semibold mb-3 text-center">
                🍀 Your Lucky Numbers
              </h3>
              <div className="flex justify-center gap-3 flex-wrap">
                {fortune.luckyNumbers.map((num, index) => (
                  <div
                    key={index}
                    className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold text-lg"
                  >
                    {num}
                  </div>
                ))}
              </div>
            </div>

                <button onClick={resetFortune} className="w-full px-6 py-4 bg-gray-600/30 hover:bg-gray-600/50 text-white rounded-xl transition-all duration-300 border border-gray-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                  <span className="relative z-10 font-semibold">Get Another Fortune</span>
                </button>
              </div>
            )}
          </div>

          <div className="text-center text-sm text-gray-400 mt-8">
            <p>✨ Each fortune brings wisdom from ancient traditions</p>
          </div>
        </div>
      </div>
    </div>
  );
}

