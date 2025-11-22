import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import type { ZodiacSign } from '../../types/index';
import Logo from '../../components/common/Logo';
import { FaArrowLeft } from 'react-icons/fa';

const zodiacSigns: ZodiacSign[] = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
];

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [zodiacSign, setZodiacSign] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register(name, email, password, zodiacSign || undefined, birthDate || undefined);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating mystical orbs */}
        <div className="absolute top-20 left-20 w-32 h-32 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute top-40 right-32 w-24 h-24 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-full blur-xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-32 left-1/3 w-28 h-28 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-full blur-xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 right-20 w-20 h-20 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-xl animate-pulse" style={{ animationDelay: '3s' }}></div>
        
        {/* Floating particles */}
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white/30 rounded-full animate-bounce" style={{ animationDelay: '0.5s' }}></div>
        <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-blue-300/50 rounded-full animate-bounce" style={{ animationDelay: '1.5s' }}></div>
        <div className="absolute bottom-1/3 left-1/2 w-1.5 h-1.5 bg-purple-300/40 rounded-full animate-bounce" style={{ animationDelay: '2.5s' }}></div>
        <div className="absolute bottom-1/4 right-1/3 w-1 h-1 bg-cyan-300/60 rounded-full animate-bounce" style={{ animationDelay: '3.5s' }}></div>
        
        {/* Magical Floating Particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white/40 rounded-full animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 10}s`,
                animationDuration: `${10 + Math.random() * 20}s`,
              }}
            />
          ))}
          {[...Array(15)].map((_, i) => (
            <div
              key={`sparkle-${i}`}
              className="absolute w-2 h-2 bg-gradient-to-r from-yellow-300 to-amber-400 rounded-full animate-sparkle"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 8}s`,
                animationDuration: `${3 + Math.random() * 4}s`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="card-glass max-w-md w-full p-8 space-y-6 animate-slide-up relative">
        {/* Back Button - Positioned at top-left of form card */}
        <div className="absolute top-4 left-4 z-10 animate-fade-in">
          <Link
            to="/"
            className="flex items-center space-x-2 text-white bg-blue-600/30 hover:bg-blue-600/50 px-4 py-3 rounded-xl transition-all duration-300 border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
            <FaArrowLeft className="text-xl relative z-10" />
            <span className="text-base font-semibold relative z-10">Back</span>
          </Link>
        </div>

        <div className="text-center">
          <div className="flex justify-center mb-4">
            <Logo size="lg" showText={true} />
          </div>
          <p className="text-gray-300 animate-fade-in">Create your account to begin your journey</p>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="animate-slide-in-left">
            <label htmlFor="name" className="block text-sm font-medium mb-2 text-white">
              Full Name
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white transition-all duration-300 hover:bg-white/10 focus:scale-105 transform"
              required
            />
          </div>

          <div className="animate-slide-in-right">
            <label htmlFor="email" className="block text-sm font-medium mb-2 text-white">
              Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white transition-all duration-300 hover:bg-white/10 focus:scale-105 transform"
              required
            />
          </div>

          <div className="animate-slide-in-left">
            <label htmlFor="password" className="block text-sm font-medium mb-2 text-white">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white transition-all duration-300 hover:bg-white/10 focus:scale-105 transform"
              required
              minLength={6}
            />
          </div>

          <div className="animate-slide-in-right">
            <label htmlFor="birthDate" className="block text-sm font-medium mb-2 text-white">
              Birth Date (Optional)
            </label>
            <input
              type="date"
              id="birthDate"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white transition-all duration-300 hover:bg-white/10 focus:scale-105 transform"
            />
          </div>

          <div className="animate-slide-in-left">
            <label htmlFor="zodiacSign" className="block text-sm font-medium mb-2 text-white">
              Zodiac Sign (Optional)
            </label>
            <select
              id="zodiacSign"
              value={zodiacSign}
              onChange={(e) => setZodiacSign(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white transition-all duration-300 hover:bg-white/10 focus:scale-105 transform"
            >
              <option value="">Select your zodiac sign</option>
              {zodiacSigns.map((sign) => (
                <option key={sign} value={sign} className="bg-gray-800">
                  {sign}
                </option>
              ))}
            </select>
          </div>

          <div className="animate-slide-in-up">
            <button
              type="submit"
              disabled={loading}
              className="w-full text-white bg-blue-600/30 hover:bg-blue-600/50 px-4 py-3 rounded-xl transition-all duration-300 border border-blue-400/50 shadow-lg hover:scale-105 transform relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer"></div>
              {loading ? (
                <div className="flex items-center justify-center space-x-2 relative z-10">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Creating account...</span>
                </div>
              ) : (
                <span className="relative z-10 font-semibold">Sign Up</span>
              )}
            </button>
          </div>
        </form>

        <div className="text-center text-sm animate-fade-in-delayed">
          <span className="text-gray-400">Already have an account? </span>
          <Link
            to="/login"
            className="text-purple-400 hover:text-purple-300 font-medium transition-colors duration-300"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

