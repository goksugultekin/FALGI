import { useState, useEffect } from 'react';
import { FaStar, FaTrash, FaEye, FaCoffee, FaEye as FaTarot, FaStar as FaHoroscope, FaQuestionCircle, FaCookie, FaCalculator, FaRobot } from 'react-icons/fa';

interface HistoryEntry {
  id: string;
  type: string;
  title: string;
  description: string;
  result: any;
  timestamp: string;
  date: string;
}

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'coffee' | 'tarot' | 'horoscope' | 'magic8ball' | 'fortune' | 'numerology' | 'ai'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    try {
      const savedHistory = JSON.parse(localStorage.getItem('fortune-history') || '[]');
      setHistory(savedHistory);
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteEntry = (id: string) => {
    if (!confirm('Bu fal kaydını silmek istediğinizden emin misiniz?')) return;
    
    try {
      const updatedHistory = history.filter(entry => entry.id !== id);
      setHistory(updatedHistory);
      localStorage.setItem('fortune-history', JSON.stringify(updatedHistory));
    } catch (error) {
      console.error('Failed to delete entry:', error);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'coffee-fortune':
        return <FaCoffee className="text-amber-500" />;
      case 'tarot':
        return <FaTarot className="text-purple-500" />;
      case 'horoscope':
        return <FaHoroscope className="text-yellow-500" />;
      case 'magic8ball':
        return <FaQuestionCircle className="text-blue-500" />;
      case 'fortune-cookie':
        return <FaCookie className="text-orange-500" />;
      case 'numerology':
        return <FaCalculator className="text-green-500" />;
      case 'ai-chat':
        return <FaRobot className="text-cyan-500" />;
      default:
        return <FaEye className="text-gray-500" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'coffee-fortune':
        return 'border-amber-500/30 bg-amber-500/10';
      case 'tarot':
        return 'border-purple-500/30 bg-purple-500/10';
      case 'horoscope':
        return 'border-yellow-500/30 bg-yellow-500/10';
      case 'magic8ball':
        return 'border-blue-500/30 bg-blue-500/10';
      case 'fortune-cookie':
        return 'border-orange-500/30 bg-orange-500/10';
      case 'numerology':
        return 'border-green-500/30 bg-green-500/10';
      case 'ai-chat':
        return 'border-cyan-500/30 bg-cyan-500/10';
      default:
        return 'border-gray-500/30 bg-gray-500/10';
    }
  };

  const filteredHistory = history.filter(entry => {
    if (activeTab === 'all') return true;
    return entry.type === activeTab;
  });

  const tabs = [
    { id: 'all', label: 'Tümü', count: history.length },
    { id: 'coffee', label: 'Kahve Falı', count: history.filter(h => h.type === 'coffee-fortune').length },
    { id: 'tarot', label: 'Tarot', count: history.filter(h => h.type === 'tarot').length },
    { id: 'horoscope', label: 'Burç', count: history.filter(h => h.type === 'horoscope').length },
    { id: 'magic8ball', label: 'Magic 8-Ball', count: history.filter(h => h.type === 'magic8ball').length },
    { id: 'fortune', label: 'Fortune Cookie', count: history.filter(h => h.type === 'fortune-cookie').length },
    { id: 'numerology', label: 'Numeroloji', count: history.filter(h => h.type === 'numerology').length },
    { id: 'ai', label: 'AI Chat', count: history.filter(h => h.type === 'ai-chat').length },
  ];

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Fal geçmişi yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">📚 Fallarım</h1>
        <p className="text-gray-300">Okuduğunuz tüm falların geçmişi burada saklanır</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-lg transition-all duration-300 ${
              activeTab === tab.id
                ? 'bg-blue-600/30 text-white border border-blue-400/50'
                : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* History List */}
      {filteredHistory.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📖</div>
          <h3 className="text-xl font-semibold text-white mb-2">Henüz fal geçmişi yok</h3>
          <p className="text-gray-300">
            {activeTab === 'all' 
              ? 'Henüz hiç fal okumadınız. Bir fal okuyarak başlayın!'
              : `${tabs.find(t => t.id === activeTab)?.label} kategorisinde henüz fal yok.`
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredHistory.map((entry) => (
            <div
              key={entry.id}
              className={`card-glass p-6 border-2 ${getTypeColor(entry.type)} transition-all duration-300 hover:scale-105`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <div className="flex-shrink-0 mt-1">
                    {getIcon(entry.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-semibold text-white">{entry.title}</h3>
                      <span className="text-xs text-gray-400 bg-white/10 px-2 py-1 rounded-full">
                        {entry.date}
                      </span>
                    </div>
                    
                    <p className="text-gray-300 mb-3 text-sm">
                      {entry.description.length > 100 
                        ? `${entry.description.substring(0, 100)}...` 
                        : entry.description
                      }
                    </p>

                    {/* Show result preview */}
                    {entry.result && (
                      <div className="bg-white/5 rounded-lg p-3 mb-3">
                        {entry.type === 'coffee-fortune' && (
                          <div>
                            <p className="text-gray-200 text-sm">
                              <strong>Semboller:</strong> {entry.result.symbols?.join(', ') || 'Belirtilmemiş'}
                            </p>
                            <p className="text-gray-200 text-sm mt-1">
                              <strong>Tavsiye:</strong> {entry.result.advice?.substring(0, 80)}...
                            </p>
                          </div>
                        )}
                        {entry.type === 'tarot' && (
                          <div>
                            <p className="text-gray-200 text-sm">
                              <strong>Spread:</strong> {entry.result.spreadType || 'Belirtilmemiş'}
                            </p>
                            <p className="text-gray-200 text-sm mt-1">
                              <strong>Kartlar:</strong> {entry.result.cards?.map((c: any) => c.name).join(', ') || 'Belirtilmemiş'}
                            </p>
                          </div>
                        )}
                        {entry.type === 'horoscope' && (
                          <div>
                            <p className="text-gray-200 text-sm">
                              <strong>Burç:</strong> {entry.result.sign || 'Belirtilmemiş'}
                            </p>
                            <p className="text-gray-200 text-sm mt-1">
                              <strong>Dönem:</strong> {entry.result.period || 'Belirtilmemiş'}
                            </p>
                          </div>
                        )}
                        {entry.type === 'magic8ball' && (
                          <div>
                            <p className="text-gray-200 text-sm">
                              <strong>Soru:</strong> {entry.result.question || 'Belirtilmemiş'}
                            </p>
                            <p className="text-gray-200 text-sm mt-1">
                              <strong>Yanıt:</strong> {entry.result.answer || 'Belirtilmemiş'}
                            </p>
                          </div>
                        )}
                        {entry.type === 'ai-chat' && (
                          <div>
                            <p className="text-gray-200 text-sm">
                              <strong>Mesaj:</strong> {entry.result.content?.substring(0, 80)}...
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center space-x-4 text-sm text-gray-400">
                      <span>📅 {new Date(entry.timestamp).toLocaleString('tr-TR')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      // Show full result in a modal or navigate to detail page
                      alert('Detaylı görüntüleme özelliği yakında eklenecek!');
                    }}
                    className="p-2 text-blue-400 hover:text-blue-300 transition-colors"
                    title="Detayları Görüntüle"
                  >
                    <FaEye />
                  </button>
                  <button
                    onClick={() => deleteEntry(entry.id)}
                    className="p-2 text-red-400 hover:text-red-300 transition-colors"
                    title="Sil"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Clear All Button */}
      {history.length > 0 && (
        <div className="mt-8 text-center">
          <button
            onClick={() => {
              if (confirm('Tüm fal geçmişini silmek istediğinizden emin misiniz?')) {
                localStorage.removeItem('fortune-history');
                setHistory([]);
              }
            }}
            className="px-6 py-3 bg-red-600/30 hover:bg-red-600/50 text-white rounded-xl transition-all duration-300 border border-red-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
            <span className="relative z-10 font-semibold">Tüm Geçmişi Temizle</span>
          </button>
        </div>
      )}
    </div>
  );
}