import React from 'react';
import { CardType } from '../game/types';

interface SuitIconProps {
  type: CardType;
  className?: string;
}

export const SuitIcon: React.FC<SuitIconProps> = ({ type, className = 'w-10 h-10' }) => {
  if (type === 'rock') {
    // DUBDUB Rock: Bold Black faceted boulder with crimson-orange edge highlight
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path
          d="M20 12L44 10L56 26L50 48L28 54L10 42L12 22L20 12Z"
          fill="#181513"
          stroke="#000000"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M22 15L41 13.5L28.5 25L22 15Z"
          fill="#F97316"
        />
        <path
          d="M20 12L28 28L44 10"
          stroke="#DC2626"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 22L28 28L56 26"
          stroke="#F97316"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M28 28L28 54"
          stroke="#DC2626"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === 'paper') {
    // DUBDUB Paper: Vivid Orange folded sheet with crisp black strokes
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path
          d="M16 10H38L50 22V54H16V10Z"
          fill="#F97316"
          stroke="#000000"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M38 10V22H50"
          fill="#FFEDD5"
          stroke="#000000"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <line x1="23" y1="31" x2="42" y2="31" stroke="#000000" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="23" y1="39" x2="42" y2="39" stroke="#000000" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="23" y1="47" x2="34" y2="47" stroke="#000000" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'scissors') {
    // DUBDUB Scissors: Bold Crimson Red twin-blade emblem with black handles
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path
          d="M25 36L49 12L53 18L31 40"
          fill="#EF4444"
          stroke="#000000"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M39 36L15 12L11 18L33 40"
          fill="#DC2626"
          stroke="#000000"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="34" r="3.5" fill="#F97316" stroke="#000000" strokeWidth="2" />
        <circle
          cx="21"
          cy="47"
          r="8"
          fill="#181513"
          stroke="#000000"
          strokeWidth="3.5"
        />
        <circle
          cx="43"
          cy="47"
          r="8"
          fill="#181513"
          stroke="#000000"
          strokeWidth="3.5"
        />
        <circle cx="21" cy="47" r="3" fill="#FFF7ED" />
        <circle cx="43" cy="47" r="3" fill="#FFF7ED" />
      </svg>
    );
  }

  // DUBDUB Wildcard: Orange, Red & Black geometric prism burst
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="dubdubWildGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="55%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#181513" />
        </linearGradient>
      </defs>
      <path
        d="M32 6L39.5 24.5L58 32L39.5 39.5L32 58L24.5 39.5L6 32L24.5 24.5L32 6Z"
        fill="url(#dubdubWildGrad)"
        stroke="#000000"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="7.5" fill="#FFF7ED" stroke="#000000" strokeWidth="3" />
      <circle cx="32" cy="32" r="2.5" fill="#DC2626" />
    </svg>
  );
};
