import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import Logo from './Logo';
import LanguageSwitcher from './LanguageSwitcher';
import CategoryIcon from './CategoryIcon';
import { FaBars, FaTimes, FaChevronDown, FaChevronRight } from 'react-icons/fa';

export default function Layout() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [menuExpanded, setMenuExpanded] = useState(true);

  const navItems = [
    { name: t('dashboard'), path: '/app/dashboard', icon: 'dashboard' },
    { name: t('tarot'), path: '/app/tarot', icon: 'tarot' },
    { name: t('horoscope'), path: '/app/horoscope', icon: 'horoscope' },
    { name: t('magic8ball'), path: '/app/magic8ball', icon: 'magic8ball' },
    { name: t('fortune.cookie'), path: '/app/fortunecookie', icon: 'fortunecookie' },
    { name: 'Kahve Falı', path: '/app/coffeefortune', icon: 'coffee' },
    { name: t('numerology'), path: '/app/numerology', icon: 'numerology' },
    { name: t('ai.chat.title'), path: '/app/ai-chat', icon: 'ai' },
    { name: t('history'), path: '/app/history', icon: 'history' },
    { name: t('profile'), path: '/app/profile', icon: 'profile' },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed top-4 left-4 z-50 md:hidden bg-blue-600/30 hover:bg-blue-600/50 text-white p-3 rounded-xl transition-all duration-300 border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
        {sidebarOpen ? <FaTimes className="relative z-10" /> : <FaBars className="relative z-10" />}
      </button>

      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed md:relative inset-y-0 left-0 z-40 w-64 md:${sidebarOpen ? 'w-64' : 'w-0'} bg-black/20 backdrop-blur-md border-r border-white/10 transition-all duration-300 ease-in-out overflow-hidden`}>
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <Logo size="lg" showText={true} />
        {/* Desktop Toggle Button - Inside Sidebar */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="hidden md:block bg-blue-600/30 hover:bg-blue-600/50 text-white p-2 rounded-lg transition-all duration-300 border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
          {sidebarOpen ? <FaTimes className="relative z-10 w-4 h-4" /> : <FaBars className="relative z-10 w-4 h-4" />}
        </button>
      </div>
      <p className="text-sm text-muted mb-6">Welcome, {user?.name}</p>
      <div className="mb-8">
        <LanguageSwitcher />
      </div>
    </div>

        <nav className="px-6 space-y-3">
          {/* Ana Sayfa - Always Visible */}
          <Link
            to="/app/dashboard"
            className={`flex items-center space-x-4 px-6 py-4 rounded-2xl transition-all duration-300 transform relative overflow-hidden ${
              location.pathname === '/app/dashboard'
                ? 'bg-blue-600/30 hover:bg-blue-600/50 text-white border border-blue-400/50 shadow-lg hover:scale-105'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            {location.pathname === '/app/dashboard' && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>}
            <CategoryIcon category="dashboard" size="sm" />
            <span className="font-medium relative z-10">{t('dashboard')}</span>
          </Link>

          {/* Menu Toggle Button */}
          <button
            onClick={() => setMenuExpanded(!menuExpanded)}
            className="w-full flex items-center justify-between px-6 py-4 rounded-2xl transition-all duration-300 text-gray-300 hover:bg-white/10 hover:text-white"
          >
            <span className="font-medium">Fal Kategorileri</span>
            {menuExpanded ? <FaChevronDown /> : <FaChevronRight />}
          </button>

          {/* Collapsible Menu Items */}
          <div className={`transition-all duration-300 overflow-hidden ${menuExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
            <div className="space-y-3">
              {navItems.slice(1, -2).map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-4 px-6 py-4 rounded-2xl transition-all duration-300 transform relative overflow-hidden ${
                    location.pathname === item.path
                      ? 'bg-blue-600/30 hover:bg-blue-600/50 text-white border border-blue-400/50 shadow-lg hover:scale-105'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {location.pathname === item.path && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>}
                  <CategoryIcon category={item.icon} size="sm" />
                  <span className="font-medium relative z-10">{item.name}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* AI Falcı Sohbet - Always Visible */}
          <Link
            to="/app/ai-chat"
            className={`flex items-center space-x-4 px-6 py-4 rounded-2xl transition-all duration-300 transform relative overflow-hidden ${
              location.pathname === '/app/ai-chat'
                ? 'bg-blue-600/30 hover:bg-blue-600/50 text-white border border-blue-400/50 shadow-lg hover:scale-105'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            {location.pathname === '/app/ai-chat' && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>}
            <CategoryIcon category="ai" size="sm" />
            <span className="font-medium relative z-10">{t('ai.chat.title')}</span>
          </Link>
        </nav>

        <div className="p-4 mt-auto absolute bottom-4 w-full md:w-64">
          <button
            onClick={logout}
            className="w-full px-4 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-200 rounded-lg transition-all flex items-center justify-center gap-2"
          >
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`p-6 md:p-8 overflow-y-auto transition-all duration-300 flex-1 md:max-w-screen-xl md:mx-auto`}>
        {/* Desktop Toggle Button - When Sidebar is Closed */}
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden md:block fixed top-4 left-4 z-50 bg-blue-600/30 hover:bg-blue-600/50 text-white p-3 rounded-xl transition-all duration-300 border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
            <FaBars className="relative z-10" />
          </button>
        )}
        <Outlet />
      </main>
    </div>
  );
}

