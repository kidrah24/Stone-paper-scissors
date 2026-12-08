import React from 'react';
import { BaseSuit, CardType } from '../game/types';
import { SuitIcon } from './SuitIcon';

export const CARD_META: Record<
  CardType,
  {
    label: string;
    short: string;
    beats: string;
    bg: string;
    badgeBg: string;
    badgeText: string;
    accentRing: string;
  }
> = {
  rock: {
    label: 'Rock',
    short: 'R',
    beats: 'Beats Scissors',
    bg: 'bg-[#F5F5F4]',
    badgeBg: 'bg-[#181513]',
    badgeText: 'text-[#F97316]',
    accentRing: 'ring-[#F97316]',
  },
  paper: {
    label: 'Paper',
    short: 'P',
    beats: 'Beats Rock',
    bg: 'bg-[#FFF7ED]',
    badgeBg: 'bg-[#F97316]',
    badgeText: 'text-black',
    accentRing: 'ring-[#F97316]',
  },
  scissors: {
    label: 'Scissors',
    short: 'S',
    beats: 'Beats Paper',
    bg: 'bg-[#FEF2F2]',
    badgeBg: 'bg-[#DC2626]',
    badgeText: 'text-white',
    accentRing: 'ring-[#EF4444]',
  },
  wildcard: {
    label: 'Wildcard',
    short: 'W',
    beats: 'Random R / P / S',
    bg: 'bg-gradient-to-br from-[#FFF7ED] via-[#FFFFFF] to-[#FEF2F2]',
    badgeBg: 'bg-gradient-to-r from-[#DC2626] via-[#F97316] to-[#181513]',
    badgeText: 'text-white',
    accentRing: 'ring-[#F97316]',
  },
};

interface GameCardProps {
  type: CardType;
  resolvedSuit?: BaseSuit;
  faceDown?: boolean;
  selected?: boolean;
  disabled?: boolean;
  winnerState?: 'win' | 'lose' | 'draw' | null;
  size?: 'sm' | 'md' | 'lg';
  shortcutKey?: string;
  onClick?: () => void;
  className?: string;
}

export const GameCard: React.FC<GameCardProps> = ({
  type,
  resolvedSuit,
  faceDown = false,
  selected = false,
  disabled = false,
  winnerState = null,
  size = 'md',
  shortcutKey,
  onClick,
  className = '',
}) => {
  const displayType: CardType = resolvedSuit ?? type;
  const meta = CARD_META[displayType];

  const sizeClasses = {
    sm: 'w-[74px] h-[104px] rounded-xl p-1.5',
    md: 'w-[90px] sm:w-[102px] h-[126px] sm:h-[142px] rounded-2xl p-2',
    lg: 'w-[128px] sm:w-[148px] h-[178px] sm:h-[206px] rounded-2xl p-3',
  }[size];

  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-11 h-11 sm:w-12 sm:h-12',
    lg: 'w-16 h-16 sm:w-20 sm:h-20',
  }[size];

  if (faceDown) {
    return (
      <div
        className={`relative select-none border-2 border-[#F97316] bg-[#141210] tile-shadow flex items-center justify-center overflow-hidden transition-transform duration-150 ${sizeClasses} ${className}`}
        aria-label="Hidden opponent card"
      >
        {/* Crisp DUBDUB black, orange, and red geometric card back */}
        <div
          className="w-full h-full rounded-lg border-2 border-[#DC2626] bg-[#181513] flex items-center justify-center relative overflow-hidden"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(220,38,38,0.42) 0px, rgba(220,38,38,0.42) 6px, rgba(249,115,22,0.22) 6px, rgba(249,115,22,0.22) 12px)',
          }}
        >
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#F97316] border-2 border-black rotate-45 flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-sm bg-[#141210]" />
          </div>
        </div>
      </div>
    );
  }

  const interactiveClasses =
    onClick && !disabled
      ? 'cursor-pointer hover:-translate-y-2 active:translate-y-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#F97316]/60'
      : 'cursor-default';

  const selectedClasses = selected
    ? `-translate-y-3 ring-4 ${meta.accentRing} bg-white`
    : '';

  const outcomeClasses =
    winnerState === 'win'
      ? 'ring-4 ring-[#F97316]'
      : winnerState === 'lose'
        ? 'opacity-55 grayscale-[25%]'
        : '';

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      disabled={onClick ? disabled : undefined}
      onClick={onClick}
      aria-pressed={onClick ? selected : undefined}
      aria-label={`${meta.label} card${type === 'wildcard' && resolvedSuit ? ' (transformed from Wildcard)' : ''}`}
      className={`relative select-none border-2 border-black ${meta.bg} tile-shadow flex flex-col justify-between transition-transform duration-150 ease-out text-left ${sizeClasses} ${interactiveClasses} ${selectedClasses} ${outcomeClasses} ${className}`}
    >
      {/* Top corner suit badge + optional keyboard shortcut */}
      <div className="flex items-center justify-between w-full">
        <span
          className={`inline-flex items-center justify-center font-display font-bold leading-none rounded-md border border-black ${meta.badgeBg} ${meta.badgeText} ${
            size === 'lg' ? 'text-xs px-2 py-0.5' : 'text-[10px] px-1.5 py-0.5'
          }`}
        >
          {meta.short}
        </span>

        {type === 'wildcard' && resolvedSuit ? (
          <span className="text-[10px] font-mono font-bold text-[#DC2626] uppercase tracking-tight">
            WILD
          </span>
        ) : shortcutKey ? (
          <span className="text-[10px] font-mono font-bold text-[#57534E] tabular-nums">
            {shortcutKey}
          </span>
        ) : null}
      </div>

      {/* Center geometric vector emblem */}
      <div className="flex items-center justify-center my-auto">
        <SuitIcon type={displayType} className={iconSizes} />
      </div>

      {/* Bottom card label */}
      <div className="w-full text-center">
        <div
          className={`font-display font-bold text-[#141210] leading-tight whitespace-nowrap ${
            size === 'lg' ? 'text-base' : size === 'md' ? 'text-xs sm:text-sm' : 'text-[11px]'
          }`}
        >
          {meta.label}
        </div>
        {size === 'lg' && (
          <div className="text-[11px] font-medium text-[#57534E] leading-tight mt-0.5">
            {type === 'wildcard' && resolvedSuit ? 'Morphed from Wildcard' : meta.beats}
          </div>
        )}
      </div>
    </Tag>
  );
};
