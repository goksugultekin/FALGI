import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showText?: boolean;
}

const Logo: React.FC<LogoProps> = ({ size = 'md', className = '', showText = false }) => {
  const sizeClasses = {
    sm: { icon: 'w-6 h-6', text: 'text-sm', container: 'gap-2' },
    md: { icon: 'w-8 h-8', text: 'text-lg', container: 'gap-3' },
    lg: { icon: 'w-12 h-12', text: 'text-2xl', container: 'gap-4' },
    xl: { icon: 'w-16 h-16', text: 'text-3xl', container: 'gap-5' }
  };

  const currentSize = sizeClasses[size];

  const LogoIcon = () => (
    <div className={`${currentSize.icon} relative ${className}`}>
      {/* Background gradient */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 animate-pulse"></div>
      <img 
        src="https://i.imgur.com/0zKqdhr.png" 
        alt="FALGI Logo" 
        className="relative z-10 w-full h-full object-cover rounded-full scale-125 animate-bounce hover:animate-ping transition-all duration-300"
        style={{ animationDuration: '2s' }}
      />
      {/* Glowing effect */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400/20 via-yellow-500/30 to-yellow-600/20 animate-pulse"></div>
    </div>
  );

  if (showText) {
    return (
      <div className={`flex items-center ${currentSize.container}`}>
        <LogoIcon />
        <span className={`${currentSize.text} font-bold bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 bg-clip-text text-transparent font-serif tracking-wide drop-shadow-lg animate-pulse hover:animate-bounce transition-all duration-300`}>
          FALGI
        </span>
      </div>
    );
  }

  return <LogoIcon />;
};

export default Logo;
