import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import Logo from './Logo';
import { FaBars, FaTimes } from 'react-icons/fa';

export default function Header() {
  const { user, logout } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <header className="bg-gradient-to-r from-mystic-900 via-mystic-800 to-mystic-900 shadow-lg border-b border-mystic-600/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Left Side - Hamburger Menu */}
          <div className="flex items-center">
            <button
              onClick={toggleMenu}
              className="text-white hover:text-accent-300 transition-colors duration-300 p-2"
            >
              {isMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>

          {/* Center - Logo and App Name */}
          <div className="flex items-center">
            <Logo size="md" showText={true} />
          </div>

          {/* Right Side - Auth Buttons and Language Switcher */}
          <div className="flex items-center space-x-2">
            {user ? (
              <button
                onClick={logout}
                className="px-3 py-1 rounded-md text-sm font-medium transition-colors text-gray-300 hover:bg-white/10"
              >
                {t('sign.out')}
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-1 rounded-md text-sm font-medium transition-all duration-300 bg-accent-600 text-white hover:bg-accent-700 hover:scale-110 hover:shadow-lg hover:shadow-blue-500/25 transform relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                  <span className="relative z-10">{t('sign.in')}</span>
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1 rounded-md text-sm font-medium transition-all duration-300 bg-accent-600 text-white hover:bg-accent-700 hover:scale-110 hover:shadow-lg hover:shadow-blue-500/25 transform relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                  <span className="relative z-10">{t('sign.up')}</span>
                </Link>
              </>
            )}
            <div className="w-px h-6 bg-gray-600/50"></div>
            <button
              onClick={() => setLanguage('en')}
              className="px-3 py-1 rounded-md text-sm font-medium transition-all duration-300 bg-blue-600/30 hover:bg-blue-600/50 text-white border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
              <span className="relative z-10">EN</span>
            </button>
            <button
              onClick={() => setLanguage('tr')}
              className="px-3 py-1 rounded-md text-sm font-medium transition-all duration-300 bg-blue-600/30 hover:bg-blue-600/50 text-white border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
              <span className="relative z-10">TR</span>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-mystic-800/50 backdrop-blur-sm border-t border-mystic-600/30">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <Link
                to="/"
                className="block px-3 py-2 text-white hover:text-accent-300 hover:bg-mystic-700/30 rounded-md transition-colors duration-300"
                onClick={() => setIsMenuOpen(false)}
              >
                {t('home')}
              </Link>
              {user ? (
                <>
                  <Link
                    to="/app/dashboard"
                    className="block px-3 py-2 text-white hover:text-accent-300 hover:bg-mystic-700/30 rounded-md transition-colors duration-300"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('dashboard')}
                  </Link>
                  <Link
                    to="/app/tarot"
                    className="block px-3 py-2 text-white hover:text-accent-300 hover:bg-mystic-700/30 rounded-md transition-colors duration-300"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('tarot')}
                  </Link>
                  <Link
                    to="/app/horoscope"
                    className="block px-3 py-2 text-white hover:text-accent-300 hover:bg-mystic-700/30 rounded-md transition-colors duration-300"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('horoscope')}
                  </Link>
                  <Link
                    to="/app/magic8ball"
                    className="block px-3 py-2 text-white hover:text-accent-300 hover:bg-mystic-700/30 rounded-md transition-colors duration-300"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('magic8ball.title')}
                  </Link>
                  <Link
                    to="/app/fortunecookie"
                    className="block px-3 py-2 text-white hover:text-accent-300 hover:bg-mystic-700/30 rounded-md transition-colors duration-300"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('fortune.cookie.title')}
                  </Link>
                  <Link
                    to="/app/numerology"
                    className="block px-3 py-2 text-white hover:text-accent-300 hover:bg-mystic-700/30 rounded-md transition-colors duration-300"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('numerology.title')}
                  </Link>
                  <Link
                    to="/app/history"
                    className="block px-3 py-2 text-white hover:text-accent-300 hover:bg-mystic-700/30 rounded-md transition-colors duration-300"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('history')}
                  </Link>
                  <Link
                    to="/app/profile"
                    className="block px-3 py-2 text-white hover:text-accent-300 hover:bg-mystic-700/30 rounded-md transition-colors duration-300"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('profile')}
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setIsMenuOpen(false);
                    }}
                    className="block w-full text-left px-3 py-2 text-white hover:text-accent-300 hover:bg-mystic-700/30 rounded-md transition-colors duration-300"
                  >
                    {t('sign.out')}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block px-3 py-2 text-white hover:text-accent-300 hover:bg-mystic-700/30 rounded-md transition-colors duration-300"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('sign.in')}
                  </Link>
                  <Link
                    to="/register"
                    className="block px-3 py-2 text-white hover:text-accent-300 hover:bg-mystic-700/30 rounded-md transition-colors duration-300"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('sign.up')}
                  </Link>
                </>
              )}
              
              {/* Language Switcher in Mobile Menu */}
              <div className="border-t border-mystic-600/30 pt-3 mt-3">
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-gray-400 text-sm mr-2">Language:</span>
                  <button
                    onClick={() => setLanguage('en')}
                    className="px-3 py-1 rounded-md text-sm font-medium transition-all duration-300 bg-blue-600/30 hover:bg-blue-600/50 text-white border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                    <span className="relative z-10">EN</span>
                  </button>
                  <button
                    onClick={() => setLanguage('tr')}
                    className="px-3 py-1 rounded-md text-sm font-medium transition-all duration-300 bg-blue-600/30 hover:bg-blue-600/50 text-white border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
                    <span className="relative z-10">TR</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
