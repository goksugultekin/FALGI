import React from 'react';
import type { TarotCard } from '../../types/index';

interface AnimatedCardProps {
  card: TarotCard;
  index: number;
  isFlipped: boolean;
  onFlip: () => void;
  position: { x: number; y: number; rotation: number };
  delay?: number;
}

export default function AnimatedCard({ 
  card, 
  index, 
  isFlipped, 
  onFlip, 
  position,
  delay = 0 
}: AnimatedCardProps) {
  return (
    <div
      className="relative cursor-pointer"
      style={{
        transform: `translate(${position.x}px, ${position.y}px) rotate(${position.rotation}deg)`,
        transition: `all 0.6s ease-in-out ${delay}ms`,
        animationDelay: `${delay}ms`,
      }}
      onClick={onFlip}
    >
      {/* Card Container */}
      <div className="relative w-32 h-48 perspective-1000">
        {/* Card Inner */}
        <div
          className={`relative w-full h-full transition-transform duration-600 preserve-3d ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Card Back */}
          <div
            className="absolute inset-0 w-full h-full backface-hidden rounded-xl shadow-2xl bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-800 border-2 border-white/20"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-2 bg-white/20 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                </div>
                <p className="text-white text-sm font-medium">FALGI</p>
              </div>
            </div>
            
            {/* Mystical Pattern */}
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-4 left-4 w-2 h-2 bg-white rounded-full"></div>
              <div className="absolute top-4 right-4 w-2 h-2 bg-white rounded-full"></div>
              <div className="absolute bottom-4 left-4 w-2 h-2 bg-white rounded-full"></div>
              <div className="absolute bottom-4 right-4 w-2 h-2 bg-white rounded-full"></div>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-white rounded-full"></div>
            </div>
          </div>

          {/* Card Front */}
          <div
            className="absolute inset-0 w-full h-full backface-hidden rounded-xl shadow-2xl bg-white border-2 border-white/20 rotate-y-180"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <div className="relative w-full h-full">
              {/* Card Image */}
              <div className="absolute inset-0 rounded-xl overflow-hidden">
                <img
                  src={card.imageUrl}
                  alt={card.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = 'data:image/svg+xml;charset=UTF-8,%3csvg width=\'24\' height=\'24\' viewBox=\'0 0 24 24\' fill=\'none\' xmlns=\'http://www.w3.org/2000/svg\'%3e%3cpath d=\'M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z\' fill=\'%23667eea\'/%3e%3cpath d=\'M12 6C9.79086 6 8 7.79086 8 10C8 12.2091 9.79086 14 12 14C14.2091 14 16 12.2091 16 10C16 7.79086 14.2091 6 12 6Z\' fill=\'%23764ba2\'/%3e%3cpath d=\'M12 16C9.79086 16 8 17.7909 8 20C8 22.2091 9.79086 24 12 24C14.2091 24 16 22.2091 16 20C16 17.7909 14.2091 16 12 16Z\' fill=\'%23667eea\'/%3e%3c/svg%3e';
                  }}
                />
              </div>

              {/* Card Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent rounded-xl"></div>

              {/* Card Name */}
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <h3 className="text-white text-sm font-bold mb-1">{card.name}</h3>
                <p className="text-white/80 text-xs">
                  {card.reversed ? 'Reversed' : 'Upright'}
                </p>
              </div>

              {/* Position Indicator */}
              <div className="absolute top-2 right-2 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">{index + 1}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


