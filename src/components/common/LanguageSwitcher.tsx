import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm text-gray-400">{t('language')}:</span>
      <div className="flex space-x-2">
        <button
          onClick={() => setLanguage('en')}
          className="px-3 py-1 rounded-md text-sm font-medium transition-all duration-300 bg-blue-600/30 hover:bg-blue-600/50 text-white border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
          <span className="relative z-10">{t('english')}</span>
        </button>
        <button
          onClick={() => setLanguage('tr')}
          className="px-3 py-1 rounded-md text-sm font-medium transition-all duration-300 bg-blue-600/30 hover:bg-blue-600/50 text-white border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
          <span className="relative z-10">{t('turkish')}</span>
        </button>
      </div>
    </div>
  );
};

export default LanguageSwitcher;


