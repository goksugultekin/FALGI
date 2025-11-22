import { useState } from 'react';
import { fortuneAPI } from '../../services/api';
import type { TarotReading } from '../../types/index';
import AnimatedCard from '../../components/fortune/AnimatedCard';
import { aiService } from '../../config/ai';
import { notificationManager } from '../../utils/notifications';

// Mock tarot cards generator
const generateMockTarotCards = (spreadType: '1-card' | '3-card' | 'celtic-cross') => {
  const allCards = [
    {
      id: 1,
      name: 'The Fool',
      meaning: 'New beginnings, spontaneity, and a free spirit.',
      reversedMeaning: 'Recklessness, poor judgment, and lack of direction.',
      suit: 'Major Arcana',
      arcana: 'major' as const,
      reversed: false,
      position: spreadType === '1-card' ? undefined : spreadType === '3-card' ? 'Past' : 'Situation',
      imageUrl: 'https://via.placeholder.com/200x300/4A5568/FFFFFF?text=The+Fool',
      description: 'The Fool represents new beginnings and the pure potential for life.'
    },
    {
      id: 2,
      name: 'The Magician',
      meaning: 'Manifestation, willpower, and skill.',
      reversedMeaning: 'Manipulation, poor planning, and untapped talents.',
      suit: 'Major Arcana',
      arcana: 'major' as const,
      reversed: false,
      position: spreadType === '1-card' ? undefined : spreadType === '3-card' ? 'Present' : 'Challenge',
      imageUrl: 'https://via.placeholder.com/200x300/4A5568/FFFFFF?text=The+Magician',
      description: 'The Magician represents the manifestation of your desires through will and skill.'
    },
    {
      id: 3,
      name: 'The High Priestess',
      meaning: 'Intuition, mystery, and hidden knowledge.',
      reversedMeaning: 'Lack of inner voice, repressed intuition, and secrets.',
      suit: 'Major Arcana',
      arcana: 'major' as const,
      reversed: false,
      position: spreadType === '1-card' ? undefined : spreadType === '3-card' ? 'Future' : 'Past',
      imageUrl: 'https://via.placeholder.com/200x300/4A5568/FFFFFF?text=High+Priestess',
      description: 'The High Priestess represents the mystery of the unconscious mind.'
    }
  ];

  const numCards = spreadType === '1-card' ? 1 : spreadType === '3-card' ? 3 : 3;
  const selectedCards = allCards.slice(0, numCards);
  
  return selectedCards;
};

export default function TarotPage() {
  const [spreadType, setSpreadType] = useState<'1-card' | '3-card' | 'celtic-cross'>('1-card');
  const [question, setQuestion] = useState('');
  const [reading, setReading] = useState<TarotReading | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);

  const flipCard = (cardIndex: number) => {
    if (flippedCards.includes(cardIndex)) return;
    
    setFlippedCards(prev => [...prev, cardIndex]);
    setIsAnimating(true);
    
    setTimeout(() => {
      setIsAnimating(false);
    }, 600);
  };

  // Enhanced validation function for meaningful sentences only
  const isValidQuestion = (text: string): boolean => {
    const trimmed = text.trim();
    if (trimmed.length < 5) return false; // Minimum 5 characters
    
    // Check for meaningful words (at least 2 words)
    const words = trimmed.split(/\s+/);
    if (words.length < 2) return false;
    
    // Check for meaningful content (not just repeated words)
    const uniqueWords = new Set(words.map(w => w.toLowerCase()));
    if (uniqueWords.size < 2) return false;
    
    // Check for common meaningless patterns
    const meaninglessPatterns = [
      /^[a-zA-Z]{1}$/, // Single letter
      /^[0-9]+$/, // Only numbers
      /^(.)\1+$/, // Repeated characters like "aaaa"
      /^(.)\1{2,}$/, // 3+ repeated characters
      /^[^a-zA-Z0-9\s]+$/, // Only special characters
      /^(.)\1{3,}$/, // 4+ repeated characters
      /^[A-Z]+$/, // All uppercase
    ];
    
    for (const pattern of meaninglessPatterns) {
      if (pattern.test(trimmed)) return false;
    }
    
    // Check for minimum meaningful words (not just articles/prepositions)
    const meaningfulWords = words.filter(word => 
      word.length > 1 && 
      !['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'a', 'an'].includes(word.toLowerCase())
    );
    
    if (meaningfulWords.length < 1) return false;
    
    return true;
  };

  const handleDrawCards = async () => {
    if (!question.trim()) {
      setError('Lütfen bir soru giriniz');
      return;
    }

    if (!isValidQuestion(question)) {
      setError('Lütfen anlamlı bir cümle giriniz. En az 2 kelime ve anlamlı içerik olmalıdır.');
      return;
    }

    setLoading(true);
    setError('');
    setFlippedCards([]);
    setReading(null);

    // Add shuffle animation delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      // Generate mock tarot cards
      const mockCards = generateMockTarotCards(spreadType);
      
      // Try to get AI Fortune Teller interpretation if API key is available
      let aiInterpretation = '';
      try {
        const cardNames = mockCards.map(card => card.name);
        // Use AI Fortune Teller for enhanced mystical responses
        aiInterpretation = await aiService.generateAIFortuneTellerReading(
          `I drew these tarot cards in a ${spreadType} spread: ${cardNames.join(', ')}. My question was: ${question}`,
          undefined
        );
      } catch (aiError) {
        console.log('AI Fortune Teller not available, trying regular tarot AI');
        try {
          const cardNames = mockCards.map(card => card.name);
          aiInterpretation = await aiService.generateTarotReading(question, cardNames, spreadType);
        } catch (secondError) {
          console.log('AI service not available, using mock interpretation');
          // Fallback to mock interpretation
          aiInterpretation = generateMockInterpretation(question, mockCards, spreadType);
        }
      }

      const mockReading = {
        spreadType,
        cards: mockCards,
        interpretation: aiInterpretation,
        question,
        timestamp: new Date().toISOString()
      };
      
      setReading(mockReading);

      // Show success notification
      notificationManager.success(
        '🔮 Tarot Falı Hazır!',
        'Tarot falınız başarıyla yorumlandı. Fallarım kısmından görüntüleyebilirsiniz.',
        5000
      );

      // Save to history
      saveToHistory(mockReading);
    } catch (err: any) {
      setError('Failed to draw cards');
      notificationManager.error(
        '❌ Fal Hatası',
        'Tarot falı yorumlanırken bir hata oluştu. Lütfen tekrar deneyin.',
        5000
      );
    } finally {
      setLoading(false);
    }
  };

  // Fallback mock interpretation generator
  const generateMockInterpretation = (question: string, cards: any[], spread: string): string => {
    const interpretations = [
      `The cards reveal that your question about "${question}" is deeply connected to your current life path. The ${spread} spread shows a journey of transformation and growth. Trust your intuition as you navigate through these changes.`,
      `Your question touches on important aspects of your spiritual journey. The cards suggest that the answer lies within your own wisdom and experience. Pay attention to the signs around you.`,
      `The mystical forces are aligning to guide you toward the answer you seek. The cards indicate that patience and reflection will bring clarity to your situation.`,
      `Your question resonates with the cosmic energies. The cards suggest that the path forward requires both courage and wisdom. Trust in your inner strength.`
    ];
    
    return interpretations[Math.floor(Math.random() * interpretations.length)];
  };

  const saveToHistory = (tarotReading: TarotReading) => {
    try {
      const history = JSON.parse(localStorage.getItem('fortune-history') || '[]');
      const newEntry = {
        id: Date.now().toString(),
        type: 'tarot',
        title: 'Tarot Falı',
        description: tarotReading.question || 'Genel tarot okuması',
        result: tarotReading,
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
      console.error('Failed to save tarot reading to history:', error);
    }
  };

  const resetReading = () => {
    setReading(null);
    setQuestion('');
  };

  return (
    <div className="max-w-4xl mx-auto relative">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating orbs */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-purple-500/20 rounded-full blur-xl animate-float"></div>
        <div className="absolute top-40 right-16 w-16 h-16 bg-blue-500/20 rounded-full blur-xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 left-20 w-24 h-24 bg-indigo-500/20 rounded-full blur-xl animate-float" style={{ animationDelay: '4s' }}></div>
        
        {/* Sparkles */}
        <div className="absolute top-32 right-32 w-2 h-2 bg-yellow-300 rounded-full animate-sparkle"></div>
        <div className="absolute top-60 left-32 w-1 h-1 bg-white rounded-full animate-sparkle" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-40 right-20 w-2 h-2 bg-amber-300 rounded-full animate-sparkle" style={{ animationDelay: '3s' }}></div>
      </div>

      <div className="relative z-10">
        <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-purple-300 via-blue-300 to-indigo-300 bg-clip-text text-transparent font-serif tracking-wide drop-shadow-lg animate-pulse transition-all duration-300">
          🎴 Tarot Card Reading
        </h1>

      {!reading ? (
        <div className="card-glass p-8 space-y-6 animate-slide-up">
          {/* Magical glow effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-blue-500/0 to-indigo-500/0 hover:from-purple-500/10 hover:via-blue-500/10 hover:to-indigo-500/10 transition-all duration-500 rounded-3xl"></div>
          
          <div className="relative z-10">
            <label className="block text-sm font-medium mb-2 text-white">Your Question</label>
            <textarea
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                // Clear error when user starts typing
                if (error) setError('');
              }}
              placeholder="What would you like to know?"
              className={`w-full px-4 py-3 bg-white/5 border rounded-lg focus:outline-none focus:ring-2 text-white resize-none transition-all duration-300 hover:bg-white/10 focus:bg-white/10 ${
                question && !isValidQuestion(question) 
                  ? 'border-red-500 focus:ring-red-500' 
                  : 'border-white/20 focus:ring-purple-500'
              }`}
              rows={3}
            />
            {question && !isValidQuestion(question) && (
              <p className="text-red-400 text-sm mt-1">
                Anlamlı bir cümle giriniz: En az 2 kelime ve anlamlı içerik
              </p>
            )}
          </div>

          <div className="relative z-10">
            <label className="block text-sm font-medium mb-3 text-white">Spread Type</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => setSpreadType('1-card')}
                className={`p-4 rounded-lg border-2 transition-all duration-300 hover:scale-105 transform relative overflow-hidden ${
                  spreadType === '1-card'
                    ? 'border-blue-500 bg-blue-500/20 text-white shadow-lg'
                    : 'border-white/20 hover:border-white/40 text-gray-300 hover:text-white'
                }`}
              >
                {spreadType === '1-card' && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>}
                <div className="relative z-10">
                  <div className="text-2xl mb-2">🎴</div>
                  <div className="font-semibold">Single Card</div>
                  <div className="text-sm opacity-80">Quick answer</div>
                </div>
              </button>

              <button
                onClick={() => setSpreadType('3-card')}
                className={`p-4 rounded-lg border-2 transition-all duration-300 hover:scale-105 transform relative overflow-hidden ${
                  spreadType === '3-card'
                    ? 'border-blue-500 bg-blue-500/20 text-white shadow-lg'
                    : 'border-white/20 hover:border-white/40 text-gray-300 hover:text-white'
                }`}
              >
                {spreadType === '3-card' && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>}
                <div className="relative z-10">
                  <div className="text-2xl mb-2">🎴🎴🎴</div>
                  <div className="font-semibold">3-Card Spread</div>
                  <div className="text-sm opacity-80">Past, Present, Future</div>
                </div>
              </button>

              <button
                onClick={() => setSpreadType('celtic-cross')}
                className={`p-4 rounded-lg border-2 transition-all duration-300 hover:scale-105 transform relative overflow-hidden ${
                  spreadType === 'celtic-cross'
                    ? 'border-blue-500 bg-blue-500/20 text-white shadow-lg'
                    : 'border-white/20 hover:border-white/40 text-gray-300 hover:text-white'
                }`}
              >
                {spreadType === 'celtic-cross' && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>}
                <div className="relative z-10">
                  <div className="text-2xl mb-2">🎴✨</div>
                  <div className="font-semibold">Celtic Cross</div>
                  <div className="text-sm opacity-80">Deep insight</div>
                </div>
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            onClick={handleDrawCards}
            disabled={loading || !question.trim() || !isValidQuestion(question)}
            className="w-full px-6 py-4 bg-blue-600/30 hover:bg-blue-600/50 text-white rounded-xl transition-all duration-300 border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
            <span className="relative z-10 font-semibold">
              {loading ? 'Shuffling cards...' : 'Draw Cards'}
            </span>
          </button>

          {/* Shuffle Animation */}
          {loading && (
            <div className="flex justify-center items-center space-x-2 mt-4">
              <div className="w-8 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg animate-shuffle"></div>
              <div className="w-8 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg animate-shuffle" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-8 h-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg animate-shuffle" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-8 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg animate-shuffle" style={{ animationDelay: '0.3s' }}></div>
              <div className="w-8 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg animate-shuffle" style={{ animationDelay: '0.4s' }}></div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="card-glass p-6">
            <h2 className="text-2xl font-semibold mb-2">Your Question</h2>
            <p className="text-gray-300 italic">"{question}"</p>
          </div>

          {/* Animated Cards Container */}
          <div className="relative min-h-96 flex items-center justify-center">
            <div className="relative flex items-center justify-center space-x-4">
              {reading.cards.map((card, index) => {
                const getCardPosition = (cardIndex: number) => {
                  const totalCards = reading.cards.length;
                  const centerOffset = (totalCards - 1) * 80 / 2; // 80px spacing
                  
                  return {
                    x: (cardIndex * 160) - centerOffset, // 160px card width
                    y: Math.sin(cardIndex * 0.5) * 20, // Slight wave
                    rotation: (cardIndex - (totalCards - 1) / 2) * 5, // Slight fan
                  };
                };

                return (
                  <AnimatedCard
                    key={index}
                    card={card}
                    index={index}
                    isFlipped={flippedCards.includes(index)}
                    onFlip={() => flipCard(index)}
                    position={getCardPosition(index)}
                    delay={index * 200}
                  />
                );
              })}
            </div>
          </div>

          {/* Card Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reading.cards.map((card, index) => (
              <div key={index} className="card-glass p-6 space-y-4">
                <div className="text-center">
                  {card.position && (
                    <div className="text-blue-400 text-sm font-semibold mb-2">
                      {card.position}
                    </div>
                  )}
                  <h3 className="text-xl font-bold">
                    {card.name}
                    {card.reversed && ' (Reversed)'}
                  </h3>
                  <p className="text-sm text-gray-400 mt-1">{card.suit}</p>
                </div>

                <div className="border-t border-white/20 pt-4">
                  <p className="text-sm text-gray-300 mb-2">
                    {card.description}
                  </p>
                  <p className="text-sm text-gray-300">
                    <strong>Meaning:</strong>{' '}
                    {card.reversed ? card.reversedMeaning : card.meaning}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* AI Interpretation */}
          {reading.interpretation && (
            <div className="card-glass p-6 bg-gradient-to-br from-purple-500/10 to-blue-500/10 border-2 border-purple-500/30">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-lg">🔮</span>
                </div>
                <h3 className="text-xl font-semibold text-white">Mystical Interpretation</h3>
              </div>
              <div className="prose prose-invert max-w-none">
                <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">
                  {reading.interpretation}
                </p>
              </div>
            </div>
          )}

          <button 
            onClick={resetReading} 
            className="w-full px-6 py-4 bg-gray-600/30 hover:bg-gray-600/50 text-white rounded-xl transition-all duration-300 border border-gray-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
            <span className="relative z-10 font-semibold">Draw New Reading</span>
          </button>
        </div>
      )}
      </div>
    </div>
  );
}
