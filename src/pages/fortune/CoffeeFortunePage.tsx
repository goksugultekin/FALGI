import { useState } from 'react';
import { aiService } from '../../config/ai';
import { useLanguage } from '../../contexts/LanguageContext';
import { FaCloudUploadAlt } from 'react-icons/fa';
import { notificationManager } from '../../utils/notifications';

interface CoffeeFortuneResult {
  description: string;
  interpretation: string;
  symbols: string[];
  advice: string;
  timestamp: string;
}

export default function CoffeeFortunePage() {
  const { t } = useLanguage();
  const [coffeeDescription, setCoffeeDescription] = useState('');
  const [result, setResult] = useState<CoffeeFortuneResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const newImageFiles = [...imageFiles];
      newImageFiles[index] = file;
      setImageFiles(newImageFiles);

      const newImagePreviews = [...imagePreviews];
      newImagePreviews[index] = URL.createObjectURL(file);
      setImagePreviews(newImagePreviews);
    }
  };

  const handleInterpret = async () => {
    if (!coffeeDescription.trim()) {
      setError('Please describe the coffee cup patterns you see');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    // Show initial notification
    notificationManager.info(
      '☕ Kahve Falı Başladı',
      'Mistik enerjiler toplanıyor... 3 dakika bekleyin',
      3000
    );

    // Add mystical 3-minute delay (no countdown)
    await new Promise(resolve => setTimeout(resolve, 180000)); // 3 minutes

    try {
      // Try to get AI Fortune Teller coffee fortune reading
      let aiInterpretation = '';
      try {
        // Use AI Fortune Teller for enhanced mystical coffee fortune reading
        const imageDescription = imageFiles.length > 0 ? 
          `The user has uploaded ${imageFiles.length} coffee cup images to help with the interpretation. ` : '';
        
        aiInterpretation = await aiService.generateAIFortuneTellerReading(
          `${imageDescription}Please provide a detailed Turkish coffee fortune reading based on these coffee cup patterns: "${coffeeDescription}". Include symbolic interpretations, mystical insights, and spiritual guidance.`,
          undefined
        );
      } catch (aiError) {
        console.log('AI Fortune Teller not available, using mock coffee fortune');
        // Fallback to mock interpretation
        aiInterpretation = generateMockCoffeeFortune(coffeeDescription);
      }

      // Parse AI response and create coffee fortune result
      const parsedResult = parseAICoffeeFortune(aiInterpretation, coffeeDescription);
      setResult(parsedResult);

      // Show success notification
      notificationManager.success(
        '🔮 Kahve Falı Hazır!',
        'Falınız başarıyla yorumlandı. Fallarım kısmından görüntüleyebilirsiniz.',
        5000
      );

      // Save to history
      saveToHistory(parsedResult);
    } catch (err: any) {
      setError('Failed to interpret coffee fortune');
      notificationManager.error(
        '❌ Fal Hatası',
        'Kahve falı yorumlanırken bir hata oluştu. Lütfen tekrar deneyin.',
        5000
      );
    } finally {
      setLoading(false);
    }
  };

  // Parse AI coffee fortune response
  const parseAICoffeeFortune = (aiContent: string, description: string): CoffeeFortuneResult => {
    // Extract symbols mentioned in the response
    const symbolMatches = aiContent.match(/(?:symbol|pattern|shape|form)[:\s]+([^.]+)/gi);
    const symbols = symbolMatches ? 
      symbolMatches.map(match => match.replace(/(?:symbol|pattern|shape|form)[:\s]+/gi, '').trim()).slice(0, 5) :
      ['Mystical patterns', 'Cosmic symbols', 'Spiritual signs'];

    // Extract advice section
    const adviceMatch = aiContent.match(/(?:advice|guidance|recommendation)[:\s]+([^.]+)/gi);
    const advice = adviceMatch ? adviceMatch[0].replace(/(?:advice|guidance|recommendation)[:\s]+/gi, '').trim() : 
      'Trust your intuition and follow your heart in the coming days.';

    return {
      description,
      interpretation: aiContent,
      symbols,
      advice,
      timestamp: new Date().toISOString()
    };
  };

  // Fallback mock coffee fortune generator
  const generateMockCoffeeFortune = (description: string): string => {
    const interpretations = [
      `The mystical patterns in your coffee cup reveal deep insights about your current journey. The symbols suggest that you are at a crossroads in your life, and the universe is guiding you toward new opportunities. The coffee grounds form shapes that indicate both challenges and blessings ahead. Trust your intuition as you navigate through these changes, for the cosmic forces are aligning in your favor.`,
      `Your coffee cup tells a story of transformation and growth. The intricate patterns suggest that you have been through difficult times, but brighter days are approaching. The symbols indicate that your patience and perseverance will be rewarded. Pay attention to the signs around you, as they hold important messages for your path forward.`,
      `The coffee fortune reveals that you are connected to powerful spiritual energies. The patterns in your cup suggest that you have a special gift for understanding the mysteries of life. The symbols indicate that your intuition is particularly strong at this time, and you should trust your inner wisdom when making important decisions.`
    ];
    
    return interpretations[Math.floor(Math.random() * interpretations.length)];
  };

  const saveToHistory = (fortuneResult: CoffeeFortuneResult) => {
    try {
      const history = JSON.parse(localStorage.getItem('fortune-history') || '[]');
      const newEntry = {
        id: Date.now().toString(),
        type: 'coffee-fortune',
        title: 'Kahve Falı',
        description: fortuneResult.description,
        result: fortuneResult,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString('tr-TR'),
      };
      
      history.unshift(newEntry);
      // Keep only last 50 entries
      if (history.length > 50) {
        history.splice(50);
      }
      
      localStorage.setItem('fortune-history', JSON.stringify(history));
    } catch (error) {
      console.error('Failed to save fortune to history:', error);
    }
  };

  const resetFortune = () => {
    setResult(null);
    setCoffeeDescription('');
    setImageFiles([]);
    setImagePreviews([]);
    setError('');
  };


  return (
    <div className="max-w-3xl mx-auto relative">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating orbs */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-amber-500/20 rounded-full blur-xl animate-float"></div>
        <div className="absolute top-40 right-16 w-16 h-16 bg-brown-500/20 rounded-full blur-xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 left-20 w-24 h-24 bg-orange-500/20 rounded-full blur-xl animate-float" style={{ animationDelay: '4s' }}></div>
        
        {/* Sparkles */}
        <div className="absolute top-32 right-32 w-2 h-2 bg-amber-300 rounded-full animate-sparkle"></div>
        <div className="absolute top-60 left-32 w-1 h-1 bg-white rounded-full animate-sparkle" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-40 right-20 w-2 h-2 bg-orange-300 rounded-full animate-sparkle" style={{ animationDelay: '3s' }}></div>
      </div>

      <div className="relative z-10">
        <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-amber-300 via-orange-300 to-brown-300 bg-clip-text text-transparent font-serif tracking-wide drop-shadow-lg animate-pulse transition-all duration-300">
          ☕ Turkish Coffee Fortune Reading
        </h1>

        {!result ? (
          <div className="card-glass p-8 space-y-6 animate-slide-up">
            {/* Magical glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/0 via-orange-500/0 to-brown-500/0 hover:from-amber-500/10 hover:via-orange-500/10 hover:to-brown-500/10 transition-all duration-500 rounded-3xl"></div>
            
            <div className="relative z-10">
              <div className="text-center mb-6">
                <div className="text-7xl mb-4">☕🔮</div>
                <p className="text-gray-300">
                  Upload photos of your coffee cup and describe the patterns for a mystical fortune reading
                </p>
              </div>

              {/* Image Upload Section */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4 text-white">📸 Upload Coffee Cup Photos</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[0, 1, 2].map((index) => (
                    <div key={index} className="relative border-2 border-dashed border-amber-400/50 rounded-lg p-4 flex flex-col items-center justify-center h-48 bg-blue-900/50 hover:border-amber-300 transition-all duration-300">
                      {imagePreviews[index] ? (
                        <img 
                          src={imagePreviews[index]} 
                          alt={`Coffee Cup ${index + 1}`} 
                          className="max-h-full max-w-full object-contain rounded-md"
                        />
                      ) : (
                        <div className="flex flex-col items-center text-amber-300">
                          <FaCloudUploadAlt className="text-4xl mb-2" />
                          <span className="text-sm">Upload Image {index + 1}</span>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        onChange={(e) => handleImageUpload(e, index)}
                        disabled={loading}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-white">
                  Coffee Cup Description
                </label>
                <textarea
                  value={coffeeDescription}
                  onChange={(e) => setCoffeeDescription(e.target.value)}
                  placeholder="Describe the patterns, shapes, and symbols you see in your coffee cup... (e.g., 'I see a heart shape, some lines that look like roads, and what appears to be a bird')"
                  className="w-full h-32 px-4 py-3 bg-white/5 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-white placeholder-gray-400 transition-all duration-300 hover:border-white/40 resize-none"
                />
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <button
                onClick={handleInterpret}
                disabled={loading}
                className="w-full px-6 py-4 bg-blue-600/30 hover:bg-blue-600/50 text-white rounded-xl transition-all duration-300 border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                <span className="relative z-10 font-semibold">
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Reading coffee patterns...
                    </div>
                  ) : (
                    'Interpret My Coffee Fortune'
                  )}
                </span>
              </button>

              {/* Loading Animation */}
              {loading && (
                <div className="flex justify-center items-center space-x-2 mt-4">
                  <div className="w-8 h-8 bg-gradient-to-br from-amber-600 to-orange-600 rounded-full animate-bounce"></div>
                  <div className="w-8 h-8 bg-gradient-to-br from-orange-600 to-brown-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-8 h-8 bg-gradient-to-br from-brown-600 to-amber-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              )}

              <div className="border-t border-white/20 pt-6 mt-6">
                <h3 className="text-lg font-semibold mb-3 text-white">💡 How to Read Coffee Patterns:</h3>
                <div className="text-gray-300 text-sm space-y-2">
                  <p>• <strong>Hearts:</strong> Love, relationships, emotional connections</p>
                  <p>• <strong>Lines/Roads:</strong> Journey, travel, life path</p>
                  <p>• <strong>Birds:</strong> Messages, news, freedom</p>
                  <p>• <strong>Circles:</strong> Completion, cycles, protection</p>
                  <p>• <strong>Trees:</strong> Growth, family, stability</p>
                  <p>• <strong>Mountains:</strong> Challenges, goals, obstacles</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="card-glass p-6">
              <h2 className="text-2xl font-semibold mb-2">Your Coffee Cup Description</h2>
              <p className="text-gray-300 italic">"{result.description}"</p>
            </div>

            {/* AI Interpretation */}
            <div className="card-glass p-6 bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-2 border-amber-500/30">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-lg">☕</span>
                </div>
                <h3 className="text-xl font-semibold text-white">Mystical Interpretation</h3>
              </div>
              <div className="prose prose-invert max-w-none">
                <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">
                  {result.interpretation}
                </p>
              </div>
            </div>

            {/* Symbols Found */}
            <div className="card-glass p-6">
              <h3 className="text-xl font-semibold mb-4 text-white">🔍 Symbols Found</h3>
              <div className="flex flex-wrap gap-3">
                {result.symbols.map((symbol, index) => (
                  <span
                    key={index}
                    className="px-4 py-2 bg-amber-500/20 border border-amber-500/40 rounded-full text-sm text-amber-200"
                  >
                    {symbol}
                  </span>
                ))}
              </div>
            </div>

            {/* Advice */}
            <div className="card-glass p-6 bg-gradient-to-br from-orange-500/10 to-brown-500/10">
              <h3 className="text-xl font-semibold mb-3 text-white">💫 Spiritual Advice</h3>
              <p className="text-gray-200 leading-relaxed">{result.advice}</p>
            </div>

            <button 
              onClick={resetFortune} 
              className="w-full px-6 py-4 bg-gray-600/30 hover:bg-gray-600/50 text-white rounded-xl transition-all duration-300 border border-gray-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
              <span className="relative z-10 font-semibold">Read Another Coffee Fortune</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}