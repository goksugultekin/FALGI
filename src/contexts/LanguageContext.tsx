import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'tr';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translation keys
const translations = {
  en: {
    // Auth
    'welcome.back': 'Welcome back!',
    'welcome.create': 'Create your account to begin your journey',
    'email': 'Email',
    'password': 'Password',
    'name': 'Name',
    'zodiac.sign': 'Zodiac Sign (Optional)',
    'birth.date': 'Birth Date (Optional)',
    'sign.in': 'Sign In',
    'sign.up': 'Sign Up',
    'sign.out': 'Sign Out',
    'dont.have.account': "Don't have an account?",
    'already.have.account': 'Already have an account?',
    'invalid.credentials': 'Invalid email or password',
    'registration.success': 'Registration successful!',
    'registration.error': 'Registration failed. Please try again.',
    
    // Navigation
    'dashboard': 'Dashboard',
    'tarot': 'Tarot',
    'horoscope': 'Horoscope',
    'magic8ball': 'Magic 8-Ball',
    'fortune.cookie': 'Fortune Cookie',
    'numerology': 'Numerology',
    'history': 'Reading History',
    'history.description': 'View all your past fortune readings',
    'profile': 'Profile Settings',
    'profile.description': 'Update your personal information',
    
    // Dashboard
    'welcome.user': 'Welcome, {name}',
    'choose.fortune': 'Choose your fortune telling method',
    'get.daily.horoscope': 'Get your daily horoscope',
    'ask.question': 'Ask the Magic 8-Ball a question',
    'draw.tarot': 'Draw Tarot cards',
    'get.fortune': 'Get a fortune cookie',
    'calculate.numerology': 'Calculate your numerology',
    
    // Fortune Types
    'tarot.reading': 'Tarot Reading',
    'tarot.description': 'Discover your destiny through mystical tarot cards',
    'daily.horoscope': 'Daily Horoscope',
    'horoscope.description': 'Get personalized astrological insights for your day',
    'magic8ball.title': 'Magic 8-Ball',
    'magic8ball.description': 'Ask yes or no questions and receive mystical answers',
    'fortune.cookie.title': 'Fortune Cookie',
    'fortune.cookie.description': 'Receive wisdom and predictions in a fortune cookie',
    'numerology.title': 'Numerology',
    'numerology.description': 'Explore the mystical significance of numbers in your life',
    
    // Welcome page
    'welcome.title': 'Where Magic Meets Your Future',
    'welcome.subtitle': 'Discover the secrets hidden in the stars, cards, and numbers that shape your journey through life.',
    
    // AI Chat
    'ai.chat.title': 'AI Psychic Chat',
    'ai.chat.subtitle': 'Ask me anything about tarot, astrology, or life guidance',
    'ai.chat.welcome': 'Hello! I\'m your AI psychic guide. Ask me anything about tarot, astrology, numerology, or life decisions. How can I help you today?',
    'ai.chat.placeholder': 'Ask me anything about your future...',
    'ai.chat.send': 'Send',
    'ai.chat.response1': 'The cards reveal that you are on the right path. Trust your intuition and follow your heart.',
    'ai.chat.response2': 'Your current situation is temporary. The stars suggest a positive change is coming soon.',
    'ai.chat.response3': 'I sense great potential in your future. Focus on your goals and remain patient.',
    'ai.chat.response4': 'The universe is aligning in your favor. This is a time for new beginnings and opportunities.',
    'ai.chat.response5': 'Your spiritual energy is strong right now. Use this time for reflection and growth.',
    
    // Common
    'loading': 'Loading...',
    'seeker': 'Seeker',
    'dashboard.subtitle': 'Your journey into the mystical realm awaits. Choose your divination method below.',
    'back.to.home': 'Back to Home',
    'home': 'Home',
    'your.zodiac.sign': 'Your Zodiac Sign',
    'view.horoscope': 'View Horoscope',
    'get.reading': 'Get Reading',
    'error': 'Error',
    'success': 'Success',
    'save': 'Save',
    'cancel': 'Cancel',
    'back': 'Back',
    'next': 'Next',
    'submit': 'Submit',
    'language': 'Language',
    'english': 'English',
    'turkish': 'Türkçe',
  },
  tr: {
    // Auth
    'welcome.back': 'Tekrar hoş geldiniz!',
    'welcome.create': 'Yolculuğunuza başlamak için hesabınızı oluşturun',
    'email': 'E-posta',
    'password': 'Şifre',
    'name': 'İsim',
    'zodiac.sign': 'Burç (İsteğe Bağlı)',
    'birth.date': 'Doğum Tarihi (İsteğe Bağlı)',
    'sign.in': 'Giriş Yap',
    'sign.up': 'Kayıt Ol',
    'sign.out': 'Çıkış Yap',
    'dont.have.account': 'Hesabınız yok mu?',
    'already.have.account': 'Zaten hesabınız var mı?',
    'invalid.credentials': 'Geçersiz e-posta veya şifre',
    'registration.success': 'Kayıt başarılı!',
    'registration.error': 'Kayıt başarısız. Lütfen tekrar deneyin.',
    
    // Navigation
    'dashboard': 'Ana Sayfa',
    'tarot': 'Tarot',
    'horoscope': 'Burç',
    'magic8ball': 'Sihirli 8-Top',
    'fortune.cookie': 'Fal Kurabiyesi',
    'numerology': 'Numeroloji',
    'history': 'Fal Geçmişi',
    'history.description': 'Geçmiş fal okumalarınızı görüntüleyin',
    'profile': 'Profil Ayarları',
    'profile.description': 'Kişisel bilgilerinizi güncelleyin',
    
    // Dashboard
    'welcome.user': 'Hoş geldiniz, {name}',
    'choose.fortune': 'Fal türünüzü seçin',
    'get.daily.horoscope': 'Günlük burcunuzu alın',
    'ask.question': 'Sihirli 8-Top\'a bir soru sorun',
    'draw.tarot': 'Tarot kartları çekin',
    'get.fortune': 'Fal kurabiyesi alın',
    'calculate.numerology': 'Numerolojinizi hesaplayın',
    
    // Fortune Types
    'tarot.reading': 'Tarot Falı',
    'tarot.description': 'Mistik tarot kartları ile kaderinizi keşfedin',
    'daily.horoscope': 'Günlük Burç',
    'horoscope.description': 'Gününüz için kişiselleştirilmiş astrolojik içgörüler alın',
    'magic8ball.title': 'Sihirli 8-Top',
    'magic8ball.description': 'Evet veya hayır soruları sorun ve mistik cevaplar alın',
    'fortune.cookie.title': 'Fal Kurabiyesi',
    'fortune.cookie.description': 'Fal kurabiyesinde bilgelik ve kehanetler alın',
    'numerology.title': 'Numeroloji',
    'numerology.description': 'Hayatınızdaki sayıların mistik anlamını keşfedin',
    
    // Welcome page
    'welcome.title': 'Sihirin Geleceğinizle Buluştuğu Yer',
    'welcome.subtitle': 'Yıldızlar, kartlar ve sayılarda gizlenen, hayat yolculuğunuzu şekillendiren sırları keşfedin.',
    
    // AI Chat
    'ai.chat.title': 'AI Falcı Sohbet',
    'ai.chat.subtitle': 'Tarot, astroloji veya yaşam rehberliği hakkında bana her şeyi sorabilirsiniz',
    'ai.chat.welcome': 'Merhaba! Ben sizin AI falcı rehberinizim. Tarot, astroloji, numeroloji veya yaşam kararları hakkında her şeyi sorabilirsiniz. Bugün size nasıl yardımcı olabilirim?',
    'ai.chat.placeholder': 'Geleceğiniz hakkında bana her şeyi sorun...',
    'ai.chat.send': 'Gönder',
    'ai.chat.response1': 'Kartlar doğru yolda olduğunuzu gösteriyor. Sezgilerinize güvenin ve kalbinizi takip edin.',
    'ai.chat.response2': 'Mevcut durumunuz geçici. Yıldızlar yakında olumlu bir değişiklik geleceğini gösteriyor.',
    'ai.chat.response3': 'Geleceğinizde büyük potansiyel hissediyorum. Hedeflerinize odaklanın ve sabırlı olun.',
    'ai.chat.response4': 'Evren sizin lehinize hizalanıyor. Bu yeni başlangıçlar ve fırsatlar zamanı.',
    'ai.chat.response5': 'Şu anda ruhsal enerjiniz güçlü. Bu zamanı düşünmek ve büyümek için kullanın.',
    
    // Common
    'loading': 'Yükleniyor...',
    'seeker': 'Arayıcı',
    'dashboard.subtitle': 'Mistik aleme yolculuğunuz bekliyor. Aşağıdan fal türünüzü seçin.',
    'back.to.home': 'Ana Sayfaya Dön',
    'home': 'Ana Sayfa',
    'your.zodiac.sign': 'Burcunuz',
    'view.horoscope': 'Burç Yorumunu Gör',
    'get.reading': 'Fal Al',
    'error': 'Hata',
    'success': 'Başarılı',
    'save': 'Kaydet',
    'cancel': 'İptal',
    'back': 'Geri',
    'next': 'İleri',
    'submit': 'Gönder',
    'language': 'Dil',
    'english': 'English',
    'turkish': 'Türkçe',
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    // Load saved language from localStorage
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'tr')) {
      setLanguage(savedLanguage);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations[typeof language]] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
