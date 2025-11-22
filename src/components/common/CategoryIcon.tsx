import React from 'react';
import { 
  FaHome, 
  FaEye, 
  FaStar, 
  FaQuestionCircle, 
  FaCookie, 
  FaCalculator,
  FaHistory,
  FaUser,
  FaGem,
  FaMoon,
  FaSun,
  FaHeart,
  FaMagic,
  FaRobot,
  FaCoffee
} from 'react-icons/fa';

interface CategoryIconProps {
  category: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-16 h-16',
};

const CategoryIcon: React.FC<CategoryIconProps> = ({ category, size = 'md', className = '' }) => {
  const iconMap: { [key: string]: React.ReactNode } = {
    dashboard: <FaHome className="text-blue-400" />,
    tarot: size === 'sm' ? (
      <img 
        src="https://i.imgur.com/0hysC7e.jpg" 
        alt="Tarot Card" 
        className="w-full h-full object-cover rounded-full border border-blue-400/50"
      />
    ) : <FaEye className="text-purple-400" />,
    horoscope: size === 'sm' ? (
      <img 
        src="https://i.imgur.com/gFsXf75.jpg" 
        alt="Horoscope" 
        className="w-full h-full object-cover rounded-full border border-blue-400/50"
      />
    ) : <FaStar className="text-yellow-400" />,
    magic8ball: size === 'sm' ? (
      <img 
        src="https://i.imgur.com/W0hh6Lq.jpg" 
        alt="Magic 8-Ball" 
        className="w-full h-full object-cover rounded-full border border-blue-400/50"
      />
    ) : <FaQuestionCircle className="text-cyan-400" />,
    fortunecookie: size === 'sm' ? (
      <img 
        src="https://i.imgur.com/xXoPfro.jpg" 
        alt="Fortune Cookie" 
        className="w-full h-full object-cover rounded-full border border-blue-400/50"
      />
    ) : <FaCookie className="text-orange-400" />,
    coffee: <FaCoffee className="text-amber-600" />,
    numerology: size === 'sm' ? (
      <img 
        src="https://i.imgur.com/yYySLib.jpg" 
        alt="Numerology" 
        className="w-full h-full object-cover rounded-full border border-blue-400/50"
      />
    ) : <FaCalculator className="text-green-400" />,
    history: <FaHistory className="text-gray-400" />,
    profile: <FaUser className="text-pink-400" />,
            ai: size === 'sm' ? (
              <img 
                src="https://i.imgur.com/jnL3jl3.jpg" 
                alt="AI Fortune Teller" 
                className="w-full h-full object-cover rounded-full border border-blue-400/50"
              />
            ) : <FaRobot className="text-purple-400" />,
    gem: <FaGem className="text-purple-400" />,
    moon: <FaMoon className="text-indigo-400" />,
    sun: <FaSun className="text-yellow-400" />,
    heart: <FaHeart className="text-red-400" />,
    magic: <FaMagic className="text-purple-400" />,
  };

  const icon = iconMap[category.toLowerCase()];

  if (!icon) {
    return <FaQuestionCircle className={`text-gray-400 ${sizeClasses[size]} ${className}`} />;
  }

  return (
    <div className={`${sizeClasses[size]} flex items-center justify-center ${className}`}>
      {icon}
    </div>
  );
};

export default CategoryIcon;