import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { FaRobot, FaUser, FaPaperPlane } from 'react-icons/fa';
import { aiService } from '../../config/ai';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

export default function AIChat() {
  const { t } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: t('ai.chat.welcome'),
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages are added
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

      try {
        // OpenAI bağlantısı kaldırıldı - fallback sistem kullanılıyor
        let aiResponseContent = '';
        try {
          // Use AI Fortune Teller for enhanced mystical responses (fallback mode)
          aiResponseContent = await aiService.generateAIFortuneTellerReading(inputMessage);
        } catch (aiError) {
          console.log('AI service using fallback mode');
          // Fallback to enhanced mock response
          aiResponseContent = generateEnhancedMockResponse(inputMessage, 'fallback');
        }

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: aiResponseContent,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error generating AI response:', error);
      // Fallback to mock response on error
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: generateAIResponse(),
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const generateAIResponse = (): string => {
    const responses = [
      t('ai.chat.response1'),
      t('ai.chat.response2'),
      t('ai.chat.response3'),
      t('ai.chat.response4'),
      t('ai.chat.response5'),
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const generateEnhancedMockResponse = (userMessage: string, errorType: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Check for specific keywords and provide contextual responses
    if (lowerMessage.includes('naber') || lowerMessage.includes('hello') || lowerMessage.includes('merhaba') || lowerMessage.includes('nee') || lowerMessage.includes('ne') || lowerMessage.includes('selam') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return `Merhaba! Ben sizin AI falcı rehberinizim. 🌟

Size nasıl yardımcı olabilirim? Tarot, astroloji, numeroloji veya yaşam kararları hakkında sorular sorabilirsiniz. 🔮`;
    }
    
    // Handle identity/personal questions with direct responses
    if (lowerMessage.includes('kimim') || lowerMessage.includes('kimsin') || lowerMessage.includes('who am i') || lowerMessage.includes('who are you')) {
      return `Ben bir AI falcı asistanıyım. Size tarot kartları, astroloji, numeroloji ve yaşam rehberliği konularında yardımcı olabilirim. 

Kendiniz hakkında daha fazla bilgi almak için:
- Doğum tarihinizi paylaşabilirsiniz (astroloji için)
- Yaşamınızdaki önemli kararlar hakkında sorular sorabilirsiniz
- Gelecek planlarınız için rehberlik isteyebilirsiniz

Size nasıl yardımcı olabilirim? 🔮`;
    }
    
    if (lowerMessage.includes('gelecek') || lowerMessage.includes('future')) {
      return `Geleceğiniz hakkında okuma yapıyorum... 🔮

Gelecek 3 ay içinde önemli değişimler yaşayacaksınız. Yeni başlangıçlar ve fırsatlar yaklaşıyor.

**Tavsiyeler:**
- Değişikliklere açık olun
- Sezgilerinize güvenin  
- Sabırlı olun

Hangi konuda daha detay istersiniz? ✨`;
    }
    
    if (lowerMessage.includes('aşk') || lowerMessage.includes('love') || lowerMessage.includes('ilişki')) {
      return `Aşk konusunda rehberlik... 💕

Sevgi enerjiniz güçlü. Yeni aşk fırsatları yaklaşıyor.

**Tavsiyeler:**
- Kalbinizi açık tutun
- Önce kendinizi sevin
- Sabırlı olun

Aşk hayatınızın hangi yönü hakkında daha fazla bilgi istersiniz? 💫`;
    }
    
    if (lowerMessage.includes('iş') || lowerMessage.includes('work') || lowerMessage.includes('kariyer')) {
      return `Kariyer rehberliği... 💼

İş hayatınızda önemli bir dönüm noktasındasınız. Yeni fırsatlar yaklaşıyor.

**Tavsiyeler:**
- Cesur adımlar atın
- Ağ kurmaya odaklanın
- Yeni beceriler öğrenin

Hangi kariyer alanında daha detaylı rehberlik istersiniz? 🚀`;
    }

    // Handle general questions that need direct answers
    if (lowerMessage.includes('nedir') || lowerMessage.includes('ne demek') || lowerMessage.includes('what is') || lowerMessage.includes('nasıl')) {
      return `Size daha iyi yardımcı olabilmem için sorunuzu daha spesifik hale getirebilir misiniz? 

Örneğin:
- "Tarot kartları nedir?"
- "Astroloji nasıl çalışır?"
- "Numeroloji ne demek?"
- "Geleceğim nasıl olacak?"

Hangi konuda bilgi almak istiyorsunuz? 🔮`;
    }

    // Handle questions that are not fortune-telling related
    if (lowerMessage.includes('hava') || lowerMessage.includes('weather') || lowerMessage.includes('saat') || lowerMessage.includes('time') || lowerMessage.includes('tarih') || lowerMessage.includes('date')) {
      return `Üzgünüm, ben sadece fal ve spiritüel konularda yardımcı olabilirim. 

Size şu konularda yardımcı olabilirim:
- Tarot kartları yorumu
- Astroloji ve burç yorumları  
- Numeroloji hesaplamaları
- Yaşam rehberliği
- Gelecek öngörüleri

Bu konulardan hangisi ilginizi çekiyor? 🔮`;
    }

    // Default enhanced response for fortune-telling related questions
    return `🔮 Mesajınızdan güçlü enerjiler hissediyorum.

**Durumunuz:**
- Ruhsal enerjiniz yüksek
- Sezgileriniz güçlü
- Yeni başlangıçlar için hazırsınız

**Tavsiyeler:**
✨ Geçmişten ders alın
🌟 Sezgilerinize güvenin
💫 Sabırlı olun

Daha spesifik bir konu hakkında soru sorabilirsiniz. Size nasıl yardımcı olabilirim? 🌟`;
  };

  return (
    <div className="max-w-4xl mx-auto p-6 relative">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating orbs */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-blue-500/20 rounded-full blur-xl animate-float"></div>
        <div className="absolute top-40 right-16 w-16 h-16 bg-purple-500/20 rounded-full blur-xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 left-20 w-24 h-24 bg-indigo-500/20 rounded-full blur-xl animate-float" style={{ animationDelay: '4s' }}></div>
        
        {/* Sparkles */}
        <div className="absolute top-32 right-32 w-2 h-2 bg-blue-300 rounded-full animate-sparkle"></div>
        <div className="absolute top-60 left-32 w-1 h-1 bg-white rounded-full animate-sparkle" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-40 right-20 w-2 h-2 bg-purple-300 rounded-full animate-sparkle" style={{ animationDelay: '3s' }}></div>
      </div>

      <div className="relative z-10">
        <div className="card-glass p-6 animate-slide-up">
          {/* Magical glow effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-purple-500/0 to-indigo-500/0 hover:from-blue-500/10 hover:via-purple-500/10 hover:to-indigo-500/10 transition-all duration-500 rounded-3xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <FaRobot className="text-white text-xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">{t('ai.chat.title')} 🔮</h2>
                <p className="text-gray-300">Ask anything about your future, relationships, career, or spiritual guidance!</p>
              </div>
            </div>

            {/* Suggested Questions */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-3">💫 Try these questions:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <button
                  onClick={() => setInputMessage("What is the most crucial point in my life right now?")}
                  className="p-3 bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white rounded-lg transition-all duration-300 text-left border border-white/20 hover:border-white/40"
                >
                  "What is the most crucial point in my life right now?"
                </button>
                <button
                  onClick={() => setInputMessage("What should I know about my near future?")}
                  className="p-3 bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white rounded-lg transition-all duration-300 text-left border border-white/20 hover:border-white/40"
                >
                  "What should I know about my near future?"
                </button>
                <button
                  onClick={() => setInputMessage("What advice do I need the most at this moment?")}
                  className="p-3 bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white rounded-lg transition-all duration-300 text-left border border-white/20 hover:border-white/40"
                >
                  "What advice do I need the most at this moment?"
                </button>
                <button
                  onClick={() => setInputMessage("What area of my life should I focus on this week?")}
                  className="p-3 bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white rounded-lg transition-all duration-300 text-left border border-white/20 hover:border-white/40"
                >
                  "What area of my life should I focus on this week?"
                </button>
              </div>
            </div>

        {/* Chat Messages */}
        <div className="h-96 overflow-y-auto mb-4 space-y-4 p-4 bg-black/20 rounded-lg">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                  message.type === 'user'
                    ? 'bg-blue-600/30 text-white border border-blue-400/50'
                    : 'bg-white/10 text-gray-100 border border-white/20'
                }`}
              >
                <div className="flex items-start gap-2">
                  {message.type === 'ai' && (
                    <FaRobot className="text-blue-400 mt-1 flex-shrink-0" />
                  )}
                  {message.type === 'user' && (
                    <FaUser className="text-white mt-1 flex-shrink-0" />
                  )}
                  <p className="text-sm">{message.content}</p>
                </div>
                <p className="text-xs opacity-70 mt-1">
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white/10 text-gray-100 px-4 py-3 rounded-2xl border border-white/20">
                <div className="flex items-center gap-2">
                  <FaRobot className="text-blue-400" />
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="flex gap-3">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={t('ai.chat.placeholder')}
            className="flex-1 px-4 py-3 bg-white/5 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-400 transition-all duration-300 hover:border-white/40"
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isTyping}
            className="px-6 py-3 bg-blue-600/30 hover:bg-blue-600/50 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-all duration-300 border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden flex items-center gap-2"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
            <FaPaperPlane className="relative z-10" />
            <span className="hidden sm:inline relative z-10">{t('ai.chat.send')}</span>
          </button>
        </div>
          </div>
        </div>
      </div>
    </div>
  );
}
