import React, { useState } from 'react';
import { soundFx } from '../utils/audio';

interface IncenseBurnerProps {
  onLit: () => void;
}

export const IncenseBurner: React.FC<IncenseBurnerProps> = ({ onLit }) => {
  const [isLit, setIsLit] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleBurn = () => {
    if (isLit || isAnimating) return;

    setIsAnimating(true);
    soundFx.playIncenseSound();

    setTimeout(() => {
      setIsLit(true);
      setIsAnimating(false);
      onLit();
    }, 2000);
  };

  return (
    <div className="flex flex-col items-center justify-center my-6 relative select-none">
      {/* Prompt Text */}
      <p className="text-amber-200/90 text-sm font-medium mb-6 animate-pulse tracking-widest">
        {isLit ? '已焚香呈祷 · 诚心向妈祖敬拜' : '点击下方香炉 · 诚心燃香'}
      </p>

      {/* Incense Burner Wrapper */}
      <div
        onClick={handleBurn}
        className={`relative cursor-pointer group p-6 rounded-full transition-transform active:scale-95 ${
          !isLit && !isAnimating ? 'hover:scale-105' : ''
        }`}
      >
        {/* Warm Orange Glow behind burner when lit / animating */}
        <div
          className={`absolute inset-0 rounded-full bg-amber-500/30 blur-2xl transition-opacity duration-1000 ${
            isLit || isAnimating ? 'opacity-100 animate-pulse' : 'opacity-0 group-hover:opacity-40'
          }`}
        />

        {/* CSS Smoke Particles Container */}
        {(isAnimating || isLit) && (
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 flex space-x-3 pointer-events-none z-10">
            <div className="w-1.5 h-16 bg-gradient-to-t from-amber-200/60 via-emerald-300/30 to-transparent rounded-full animate-smoke-1 opacity-75 blur-[1px]" />
            <div className="w-2 h-20 bg-gradient-to-t from-amber-300/80 via-emerald-200/40 to-transparent rounded-full animate-smoke-2 opacity-90 blur-[1px]" />
            <div className="w-1.5 h-14 bg-gradient-to-t from-amber-200/50 via-emerald-300/20 to-transparent rounded-full animate-smoke-3 opacity-70 blur-[1px]" />
          </div>
        )}

        {/* Incense Sticks & Flame Embers */}
        <div className="relative flex justify-center space-x-2 -mb-2 z-0">
          <div className="w-1 h-20 bg-amber-900/80 rounded-t-full relative">
            {(isLit || isAnimating) && (
              <div className="absolute top-0 -left-0.5 w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_10px_#f59e0b] animate-ping" />
            )}
          </div>
          <div className="w-1 h-24 bg-amber-950 rounded-t-full relative">
            {(isLit || isAnimating) && (
              <div className="absolute top-0 -left-0.5 w-2 h-2 rounded-full bg-orange-400 shadow-[0_0_12px_#ea580c] animate-pulse" />
            )}
          </div>
          <div className="w-1 h-20 bg-amber-900/80 rounded-t-full relative">
            {(isLit || isAnimating) && (
              <div className="absolute top-0 -left-0.5 w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_10px_#f59e0b] animate-ping" />
            )}
          </div>
        </div>

        {/* Bronze Incense Burner SVG (3D styled) */}
        <div className="relative z-10 w-44 h-36 drop-shadow-[0_10px_15px_rgba(0,0,0,0.6)]">
          <svg viewBox="0 0 160 130" className="w-full h-full">
            <defs>
              <linearGradient id="bronzeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8c6a38" />
                <stop offset="35%" stopColor="#d4af37" />
                <stop offset="70%" stopColor="#5c431d" />
                <stop offset="100%" stopColor="#36250e" />
              </linearGradient>
              <linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ffd700" />
                <stop offset="50%" stopColor="#fff8dc" />
                <stop offset="100%" stopColor="#b8860b" />
              </linearGradient>
            </defs>

            {/* Feet */}
            <path d="M 30 95 Q 25 120 15 122 Q 35 125 45 105 Z" fill="url(#bronzeGrad)" />
            <path d="M 130 95 Q 135 120 145 122 Q 125 125 115 105 Z" fill="url(#bronzeGrad)" />
            <path d="M 80 100 L 80 125 Q 75 128 85 128 Z" fill="#36250e" />

            {/* Main Cauldron Body */}
            <ellipse cx="80" cy="70" rx="60" ry="35" fill="url(#bronzeGrad)" stroke="#ffd700" strokeWidth="1" />
            <ellipse cx="80" cy="50" rx="55" ry="12" fill="#291a08" stroke="url(#goldRim)" strokeWidth="2.5" />

            {/* Handles (耳) */}
            <path d="M 18 55 C 2 45, 2 70, 22 72 Z" fill="url(#bronzeGrad)" stroke="#ffd700" strokeWidth="1" />
            <path d="M 142 55 C 158 45, 158 70, 138 72 Z" fill="url(#bronzeGrad)" stroke="#ffd700" strokeWidth="1" />

            {/* Decorative relief (Mazu Shrine Seal / Character) */}
            <circle cx="80" cy="75" r="14" fill="#1c1205" stroke="#ffd700" strokeWidth="1" />
            <text x="80" y="80" textAnchor="middle" fill="#ffd700" fontSize="13" fontWeight="bold" fontFamily="serif">
              福
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
};
