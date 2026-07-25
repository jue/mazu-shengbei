import React from 'react';
import { BlockFace, SkinItem } from '../types';

interface MoonBlockProps {
  face: BlockFace; // 'flat' or 'convex'
  skin?: SkinItem;
  isRevealed?: boolean;
  size?: number; // default 120
  side?: 'left' | 'right';
  className?: string;
}

export const MoonBlock: React.FC<MoonBlockProps> = ({
  face,
  skin,
  isRevealed = false,
  size = 120,
  side = 'left',
  className = '',
}) => {
  // Default skin fallback (Raw Wood)
  const primaryColor = skin?.primaryColor || '#8B4513';
  const secondaryColor = skin?.secondaryColor || '#D2691E';
  const accentColor = skin?.accentColor || '#FFD700';
  const isFlat = face === 'flat';

  // Highlight outline styling on reveal
  // Flat -> Gold outline
  // Convex -> Dark outline
  const revealGlowClass = isRevealed
    ? isFlat
      ? 'ring-4 ring-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.8)]'
      : 'ring-4 ring-slate-800 shadow-[0_0_20px_rgba(30,41,59,0.9)]'
    : '';

  // Mirror or rotate right block slightly for natural pair look
  const sideTransform = side === 'right' ? 'scale-x-[-1] rotate-12' : '-rotate-12';

  return (
    <div className={`relative flex flex-col items-center justify-center transition-all duration-300 ${className}`}>
      <div
        style={{ width: size, height: size * 0.9 }}
        className={`relative flex items-center justify-center rounded-2xl p-2 transition-transform ${revealGlowClass}`}
      >
        <svg
          viewBox="0 0 100 100"
          className={`w-full h-full drop-shadow-xl transition-transform duration-500 ${sideTransform}`}
        >
          <defs>
            {/* Base material gradient */}
            <linearGradient id={`grad_${skin?.id || 'def'}_${face}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={primaryColor} />
              <stop offset="60%" stopColor={secondaryColor} />
              <stop offset="100%" stopColor={primaryColor} />
            </linearGradient>

            {/* Inner shade for 3D convex/flat effect */}
            <radialGradient id={`inner_shade_${skin?.id || 'def'}`} cx="30%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
              <stop offset="70%" stopColor="#000000" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.5" />
            </radialGradient>

            {/* Gold highlight for flat face */}
            <linearGradient id="gold_edge" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFE066" />
              <stop offset="50%" stopColor="#FFD700" />
              <stop offset="100%" stopColor="#B8860B" />
            </linearGradient>
          </defs>

          {/* Crescent Moon Crescent Shape (筊杯) */}
          {/* Flat Face: Inner flat surface visible */}
          {/* Convex Face: Curved 3D back visible */}
          {isFlat ? (
            <g>
              {/* Outer crescent outline */}
              <path
                d="M 15 50 C 15 15, 85 15, 85 50 C 85 70, 55 85, 50 85 C 45 85, 15 70, 15 50 Z"
                fill={`url(#grad_${skin?.id || 'def'}_${face})`}
                stroke={isRevealed ? '#FFD700' : secondaryColor}
                strokeWidth={isRevealed ? '3' : '1.5'}
              />
              {/* Flat inner face texture / ring */}
              <path
                d="M 22 48 C 22 22, 78 22, 78 48 C 78 63, 53 76, 50 76 C 47 76, 22 63, 22 48 Z"
                fill={`url(#grad_${skin?.id || 'def'}_${face})`}
                fillOpacity="0.85"
                stroke={accentColor}
                strokeWidth="1"
                strokeDasharray="2,2"
              />
              {/* Wood / Material Grain lines */}
              <path d="M 30 35 Q 50 25 70 35" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1" fill="none" />
              <path d="M 25 50 Q 50 40 75 50" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1" fill="none" />
              {/* Subtle Mazu Yun纹 (cloud symbol) */}
              <circle cx="50" cy="45" r="8" fill="none" stroke={accentColor} strokeOpacity="0.4" strokeWidth="1" />
            </g>
          ) : (
            <g>
              {/* Curved 3D Convex Back Face */}
              <path
                d="M 12 50 C 12 10, 88 10, 88 50 C 88 88, 58 92, 50 92 C 42 92, 12 88, 12 50 Z"
                fill={`url(#grad_${skin?.id || 'def'}_${face})`}
                stroke={isRevealed ? '#334155' : '#475569'}
                strokeWidth={isRevealed ? '3' : '1.5'}
              />
              {/* 3D Ridge Line (脊) along the convex spine */}
              <path
                d="M 50 15 L 50 88"
                stroke="#000000"
                strokeOpacity="0.3"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Highlights on convex curve */}
              <path
                d="M 25 35 C 35 20, 65 20, 75 35"
                stroke="#FFFFFF"
                strokeOpacity="0.3"
                strokeWidth="2"
                fill="none"
              />
              {/* Inner 3D Shade Overlay */}
              <path
                d="M 12 50 C 12 10, 88 10, 88 50 C 88 88, 58 92, 50 92 C 42 92, 12 88, 12 50 Z"
                fill={`url(#inner_shade_${skin?.id || 'def'})`}
              />
            </g>
          )}
        </svg>

        {/* Revealed Label Badge: Flat -> 平 (Gold) / Convex -> 凸 (Dark) */}
        {isRevealed && (
          <div
            className={`absolute -bottom-2 transform px-2.5 py-0.5 rounded-full text-xs font-bold tracking-widest shadow-lg transition-transform animate-bounce ${
              isFlat
                ? 'bg-amber-400 text-amber-950 border border-amber-200'
                : 'bg-slate-800 text-amber-100 border border-slate-600'
            }`}
          >
            {isFlat ? '平' : '凸'}
          </div>
        )}
      </div>
    </div>
  );
};
