import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import Header from '../components/common/Header';

// Tarot kartları (aynı görsel + farklı overlay)
const tarotCards = [
  { id: 1, name: 'The Lovers', imageUrl: 'https://i.imgur.com/m1omS5D.jpg', gradient: 'from-purple-400 to-indigo-500' },
  { id: 2, name: 'The Star',   imageUrl: 'https://i.imgur.com/m1omS5D.jpg', gradient: 'from-blue-400 to-cyan-500' },
  { id: 3, name: 'The Moon',   imageUrl: 'https://i.imgur.com/m1omS5D.jpg', gradient: 'from-indigo-400 to-purple-500' },
  { id: 4, name: 'The Sun',    imageUrl: 'https://i.imgur.com/m1omS5D.jpg', gradient: 'from-yellow-400 to-orange-500' },
  { id: 5, name: 'The World',  imageUrl: 'https://i.imgur.com/m1omS5D.jpg', gradient: 'from-green-400 to-teal-500' },
];

export default function WelcomePage() {
  const { t, language } = useLanguage();
  const [animationPhase, setAnimationPhase] = useState<number>(0);
  const [textIndex, setTextIndex] = useState<number>(0);

  // Farklı anlamlı yazılar - İngilizce ve Türkçe
  const inspirationalTexts = {
    en: [
      "Discover the secrets hidden in the stars, cards, and numbers that shape your journey through life.",
      "Unlock the mysteries of your destiny through ancient wisdom and modern insight.",
      "Find guidance in the cosmic patterns that illuminate your path forward.",
      "Embrace the magic within you and let the universe reveal its secrets.",
      "Connect with the spiritual forces that guide your soul's journey.",
      "Awaken your inner wisdom through the timeless art of divination.",
      "Let the stars whisper their secrets and guide you to your true purpose.",
      "Discover the hidden patterns that shape your destiny and illuminate your way."
    ],
    tr: [
      "Yıldızlar, kartlar ve sayılarda gizlenen, hayat yolculuğunuzu şekillendiren sırları keşfedin.",
      "Kadim bilgelik ve modern içgörü ile kaderinizin gizemlerini çözün.",
      "İleriye giden yolunuzu aydınlatan kozmik desenlerde rehberlik bulun.",
      "İçinizdeki büyüyü kucaklayın ve evrenin sırlarını açığa çıkarmasına izin verin.",
      "Ruhunuzun yolculuğunu yönlendiren ruhani güçlerle bağlantı kurun.",
      "Kehanet sanatının zamansız bilgeliği ile içsel bilgeliğinizi uyandırın.",
      "Yıldızların sırlarını fısıldamasına ve sizi gerçek amacınıza yönlendirmesine izin verin.",
      "Kaderinizi şekillendiren ve yolunuzu aydınlatan gizli desenleri keşfedin."
    ]
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationPhase((prev) => (prev + 1) % 6); // 6 faz arasında döndür
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const textInterval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % inspirationalTexts.en.length);
    }, 5000); // Her 5 saniyede değiş
    return () => clearInterval(textInterval);
  }, []);

  // Sadece sınıf döndürüyoruz; kullanılmayan değişken yok
  const getCardPosition = (index: number): string => {
    const base = 'absolute transition-all duration-1000 ease-in-out';
    switch (animationPhase) {
      case 0: // merkezde üst üste
        return `${base} translate-x-0 translate-y-0 rotate-0 ${index === 0 ? 'scale-100 opacity-100' : 'scale-90 opacity-80'}`;
      case 1: // sola dağılma (pozisyonu inline style belirleyecek)
      case 2: // sağa dağılma
      case 3: // yelpaze
      case 4: // çember
      case 5: // rastgele
        return `${base}`;
      default:
        return base;
    }
  };

  // Pozisyon/transform hesaplarını inline style ile yapıyoruz
  const getCardStyle = (index: number): React.CSSProperties => {
    const base: React.CSSProperties = { transition: 'all 600ms ease-in-out' };

    switch (animationPhase) {
      case 0: // Center stack
        return {
          ...base,
          transform: `translate(0, 0) rotate(0deg) scale(${index === 0 ? 1 : 0.9})`,
          opacity: index === 0 ? 1 : 0.8,
        };
      case 1: { // Scatter left
        const leftOffset = index * 35 - 70;
        const leftRotation = index * 12 - 24;
        return {
          ...base,
          transform: `translate(${leftOffset}px, ${index * 8 - 16}px) rotate(${leftRotation}deg) scale(${index === 0 ? 0.95 : 0.85})`,
          opacity: index === 0 ? 0.9 : 0.7,
        };
      }
      case 2: { // Scatter right
        const rightOffset = index * 35 - 70;
        const rightRotation = index * 12 - 24;
        return {
          ...base,
          transform: `translate(${rightOffset}px, ${index * 8 - 16}px) rotate(${rightRotation}deg) scale(${index === 0 ? 0.95 : 0.85})`,
          opacity: index === 0 ? 0.9 : 0.7,
        };
      }
      case 3: { // Fan out
        const fanOffset = index * 25 - 50;
        const fanRotation = index * 15 - 30;
        return {
          ...base,
          transform: `translate(${fanOffset}px, ${index * 5 - 10}px) rotate(${fanRotation}deg) scale(${index === 0 ? 0.9 : 0.8})`,
          opacity: index === 0 ? 0.85 : 0.6,
        };
      }
      case 4: { // Circle formation
        const angle = index * 72 - 144; // 360/5
        const radius = 60;
        const x = Math.cos((angle * Math.PI) / 180) * radius;
        const y = Math.sin((angle * Math.PI) / 180) * radius;
        return {
          ...base,
          transform: `translate(${x}px, ${y}px) rotate(${angle + 90}deg) scale(0.8)`,
          opacity: 0.75,
        };
      }
      case 5: { // Random-ish scatter (deterministic)
        const offset = index * 30 - 60;
        const rot = index * 20 - 40;
        return {
          ...base,
          transform: `translate(${offset}px, ${index * 12 - 24}px) rotate(${rot}deg) scale(${index === 0 ? 0.9 : 0.8})`,
          opacity: index === 0 ? 0.8 : 0.65,
        };
      }
      default:
        return base;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <Header />
      
      {/* Main Content */}
      <div className="relative flex-1 flex flex-col items-center justify-center overflow-hidden text-white p-4 bg-[#0d1521]">

        {/* İçerik */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-4xl mx-auto">

        {/* Tarot Kartları vitrini */}
        <div className="relative w-96 h-80 mb-12 flex items-center justify-center">
          {tarotCards.slice(0, 5).map((card, index) => (
            <div
              key={card.id}
              className={`w-40 h-56 rounded-2xl shadow-2xl ${getCardPosition(index)}`}
              style={{
                background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`,
                border: '2px solid rgba(255,255,255,0.3)',
                boxShadow: '0 15px 35px rgba(0,0,0,0.4)',
                zIndex: 5 - index,
                ...getCardStyle(index),
              }}
            >
              <img
                src={card.imageUrl}
                alt={card.name}
                className="absolute inset-0 w-full h-full object-cover rounded-2xl"
                onError={(e) => {
                  // Görsel yüklenmezse kart yine görünür kalsın, sadece img’i gizle
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${card.gradient} opacity-20`} />
            </div>
          ))}
        </div>

        {/* Başlık + açıklama */}
        <div className="text-center mb-10 animate-fade-in-delayed">
          <h2 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-300 via-amber-300 to-amber-600 bg-clip-text text-transparent font-serif tracking-wide drop-shadow-lg animate-pulse transition-all duration-300 leading-tight">
            {t('welcome.title')}
          </h2>
          <p className="text-xl bg-gradient-to-r from-blue-300 via-amber-300 to-amber-600 bg-clip-text text-transparent font-serif tracking-wide drop-shadow-lg animate-pulse transition-all duration-500 max-w-2xl mx-auto leading-relaxed">
            {inspirationalTexts[language][textIndex]}
          </p>
        </div>



        {/* (Opsiyonel) Özellik ızgarası */}
          <div className="mt-20 w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 text-center">
            {/* ikon/özellik kartları sonra eklenebilir */}
          </div>
        </div>
      </div>
    </div>
  );
}
