import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import CategoryIcon from '../components/common/CategoryIcon';
import { getZodiacImage, getZodiacEmoji } from '../utils/zodiacImages';

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const fortuneTypes = [
    {
      name: t('tarot.reading'),
      description: t('tarot.description'),
      icon: 'tarot',
      path: '/app/tarot',
      gradient: 'from-blue-600 to-purple-600',
    },
    {
      name: t('daily.horoscope'),
      description: t('horoscope.description'),
      icon: 'horoscope',
      path: '/app/horoscope',
      gradient: 'from-cyan-500 to-blue-600',
    },
    {
      name: t('magic8ball.title'),
      description: t('magic8ball.description'),
      icon: 'magic8ball',
      path: '/app/magic8ball',
      gradient: 'from-indigo-600 to-blue-700',
    },
    {
      name: t('fortune.cookie.title'),
      description: t('fortune.cookie.description'),
      icon: 'fortunecookie',
      path: '/app/fortunecookie',
      gradient: 'from-blue-500 to-cyan-600',
    },
    {
      name: 'Kahve Falı',
      description: 'Türk kahvesi fincanındaki desenlerden geleceğinizi öğrenin',
      icon: 'coffee',
      path: '/app/coffeefortune',
      gradient: 'from-amber-600 to-orange-600',
    },
    {
      name: t('numerology.title'),
      description: t('numerology.description'),
      icon: 'numerology',
      path: '/app/numerology',
      gradient: 'from-teal-500 to-blue-600',
    },
        {
          name: t('ai.chat.title'),
          description: t('ai.chat.subtitle'),
          icon: 'ai',
          path: '/app/ai-chat',
          gradient: 'from-purple-500 to-pink-600',
        },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <div className="text-center mb-12 animate-fade-in">
        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-300 via-amber-300 to-amber-600 bg-clip-text text-transparent font-serif tracking-wide drop-shadow-lg animate-pulse transition-all duration-300 leading-tight">
{t('welcome.back')} {user?.name || t('seeker')}
        </h1>
        <p className="text-xl bg-gradient-to-r from-blue-300 via-amber-300 to-amber-600 bg-clip-text text-transparent font-serif tracking-wide drop-shadow-lg animate-pulse transition-all duration-500 max-w-2xl mx-auto leading-relaxed">
          {t('dashboard.subtitle')}
        </p>
      </div>

      {/* Zodiac Sign Card */}
      {user?.zodiacSign && (
        <div className="card-elevated p-8 mb-12 animate-slide-up">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center overflow-hidden border-2 border-blue-400/50 shadow-lg">
                <img 
                  src={getZodiacImage(user.zodiacSign)} 
                  alt={`${user.zodiacSign} Zodiac Sign`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback to emoji if image fails to load
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent) {
                      parent.innerHTML = `<span class="text-2xl">${getZodiacEmoji(user.zodiacSign)}</span>`;
                      parent.className = 'w-16 h-16 bg-gradient-to-br from-warm-400 to-warm-600 rounded-2xl flex items-center justify-center';
                    }
                  }}
                />
              </div>
              <div>
                <h3 className="text-2xl font-semibold text-white">{t('your.zodiac.sign')}</h3>
                <p className="text-warm-300 text-3xl font-bold">{user.zodiacSign}</p>
              </div>
            </div>
            <Link
              to="/app/horoscope"
              className="text-white bg-blue-600/30 hover:bg-blue-600/50 px-4 py-3 rounded-xl transition-all duration-300 border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
              <span className="relative z-10 font-semibold">{t('view.horoscope')}</span>
            </Link>
          </div>
        </div>
      )}

      {/* Fortune Types Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
        {fortuneTypes.map((fortune, index) => (
          <Link
            key={fortune.path}
            to={fortune.path}
            className="card-glass p-8 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20 transition-all duration-500 group animate-slide-up relative overflow-hidden"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {/* Magical glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-blue-500/0 to-cyan-500/0 group-hover:from-purple-500/10 group-hover:via-blue-500/10 group-hover:to-cyan-500/10 transition-all duration-500 rounded-3xl"></div>
            
            <div className="relative z-10">
              <div className="mb-6 group-hover:animate-bounce">
                {fortune.icon === 'tarot' ? (
                  <div className="w-16 h-16 mx-auto flex items-center justify-center">
                    <img 
                      src="https://i.imgur.com/0hysC7e.jpg" 
                      alt="Tarot Card" 
                      className="w-full h-full object-cover rounded-full shadow-lg border-2 border-blue-400/50"
                    />
                  </div>
                ) : fortune.icon === 'horoscope' ? (
                  <div className="w-16 h-16 mx-auto flex items-center justify-center">
                    <img 
                      src="https://i.imgur.com/gFsXf75.jpg" 
                      alt="Horoscope" 
                      className="w-full h-full object-cover rounded-full shadow-lg border-2 border-blue-400/50"
                    />
                  </div>
                ) : fortune.icon === 'magic8ball' ? (
                  <div className="w-16 h-16 mx-auto flex items-center justify-center">
                    <img 
                      src="https://i.imgur.com/W0hh6Lq.jpg" 
                      alt="Magic 8-Ball" 
                      className="w-full h-full object-cover rounded-full shadow-lg border-2 border-blue-400/50"
                    />
                  </div>
                ) : fortune.icon === 'fortunecookie' ? (
                  <div className="w-16 h-16 mx-auto flex items-center justify-center">
                    <img 
                      src="https://i.imgur.com/xXoPfro.jpg" 
                      alt="Fortune Cookie" 
                      className="w-full h-full object-cover rounded-full shadow-lg border-2 border-blue-400/50"
                    />
                  </div>
                ) : fortune.icon === 'numerology' ? (
                  <div className="w-16 h-16 mx-auto flex items-center justify-center">
                    <img 
                      src="https://i.imgur.com/yYySLib.jpg" 
                      alt="Numerology" 
                      className="w-full h-full object-cover rounded-full shadow-lg border-2 border-blue-400/50"
                    />
                  </div>
        ) : fortune.icon === 'ai' ? (
          <div className="w-16 h-16 mx-auto flex items-center justify-center">
            <img 
              src="https://i.imgur.com/jnL3jl3.jpg" 
              alt="AI Fortune Teller" 
              className="w-full h-full object-cover rounded-full shadow-lg border-2 border-blue-400/50"
            />
          </div>
        ) : (
                  <CategoryIcon category={fortune.icon} size="lg" />
                )}
              </div>
              <h3 className="text-2xl font-semibold mb-3 text-white group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-purple-400 group-hover:to-cyan-400 group-hover:bg-clip-text transition-all duration-300">{fortune.name}</h3>
              <p className="text-muted text-base leading-relaxed mb-6 group-hover:text-white/80 transition-colors duration-300">{fortune.description}</p>
              <div className="flex items-center text-accent-400 group-hover:text-accent-300 transition-all duration-300">
                <span className="font-medium group-hover:scale-110 transform transition-transform duration-300">{t('get.reading')}</span>
                <span className="ml-2 group-hover:translate-x-2 group-hover:scale-125 transition-all duration-300 text-lg">
                  ✨
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Bottom Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Link to="/app/history" className="card-glass p-8 hover:scale-105 transition-all duration-300 group">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-gradient-to-br from-accent-600 to-accent-700 rounded-2xl flex items-center justify-center">
              <CategoryIcon category="history" size="lg" />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2 text-white">{t('history')}</h3>
              <p className="text-muted">
                {t('history.description')}
              </p>
            </div>
          </div>
        </Link>

        <Link to="/app/profile" className="card-glass p-8 hover:scale-105 transition-all duration-300 group">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-gradient-to-br from-accent-600 to-accent-700 rounded-2xl flex items-center justify-center">
              <CategoryIcon category="profile" size="lg" />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2 text-white">{t('profile')}</h3>
              <p className="text-muted">
                {t('profile.description')}
              </p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}

