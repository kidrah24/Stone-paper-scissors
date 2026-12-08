import React from 'react';
import { Volume2, VolumeX, Play } from 'lucide-react';
import { LifetimeStats } from '../game/types';
import { GameCard } from './GameCard';

interface TitleScreenProps {
  stats: LifetimeStats;
  muted: boolean;
  onToggleMute: () => void;
  onStartMatch: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  stats,
  muted,
  onToggleMute,
  onStartMatch,
}) => {
  return (
    <div className="min-h-screen w-full board-grid-bg flex flex-col justify-between p-4 sm:p-8 relative text-[#FAF7F2]">
      {/* Minimal Top Bar */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between">
        <div className="font-display font-extrabold text-lg tracking-tight text-white whitespace-nowrap shrink-0">
          DUBDUB
        </div>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border-2 border-[#362F2B] bg-[#181513] text-white text-xs font-semibold tile-shadow-sm hover:border-[#F97316] active:translate-y-0.5 transition-colors transition-transform cursor-pointer whitespace-nowrap shrink-0"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-[#EF4444]" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#F97316]" />
          )}
          <span>{muted ? 'Muted' : 'Sound On'}</span>
        </button>
      </header>

      {/* Main Hero Centerpiece */}
      <main className="w-full max-w-5xl mx-auto my-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left: Bespoke DUBDUB Title Lockup & Start CTA */}
        <div className="lg:col-span-6 flex flex-col items-start text-left">
          {/* Bespoke inline SVG DUBDUB Lockup */}
          <div className="mb-5">
            <svg
              viewBox="0 0 380 86"
              className="w-full max-w-[360px] h-auto"
              role="img"
              aria-label="DUBDUB"
            >
              {/* Tactile Orange/Red/Black emblem */}
              <rect x="2" y="10" width="64" height="64" rx="14" fill="#DC2626" stroke="#000000" strokeWidth="4" />
              <rect x="14" y="22" width="40" height="40" rx="8" fill="#F97316" stroke="#000000" strokeWidth="3" />
              <path
                d="M34 27L40 40L52 42L40 48L34 57L28 48L16 42L28 40L34 27Z"
                fill="#141210"
                stroke="#FAF7F2"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              <text
                x="84"
                y="49"
                fill="#FFFFFF"
                fontFamily="Outfit, sans-serif"
                fontWeight="800"
                fontSize="44"
                letterSpacing="-1"
              >
                DUB<tspan fill="#F97316">DUB</tspan>
              </text>
              <text
                x="86"
                y="74"
                fill="#EF4444"
                fontFamily="Outfit, sans-serif"
                fontWeight="700"
                fontSize="16"
                letterSpacing="2.5"
              >
                RPS CARD BATTLE
              </text>
            </svg>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-snug max-w-md [text-wrap:balance]">
            Ten cards. Ten rounds. Outread an adaptive opponent.
          </h1>

          <p className="mt-3 text-sm sm:text-base text-[#A8A29E] leading-relaxed max-w-md">
            Both decks hold 3 Rock, 3 Paper, 3 Scissors, and 1 Wildcard. Every card can only be played once—count the discards and time your Wildcard.
          </p>

          {/* Clean unboxed stats metadata when user has history */}
          {stats.matchesPlayed > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-[#A8A29E] tabular-nums">
              <span>
                Matches: <strong className="text-white">{stats.matchesPlayed}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Wins: <strong className="text-[#EF4444]">{stats.wins}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Draws: <strong className="text-white">{stats.draws}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Best Score: <strong className="text-[#F97316]">{stats.bestScore}/10</strong>
              </span>
            </div>
          )}

          {/* Primary Start CTA */}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartMatch}
              className="inline-flex items-center gap-3 px-7 py-3.5 rounded-2xl border-2 border-black bg-[#EA580C] hover:bg-[#DC2626] text-white font-display font-bold text-lg tile-shadow active:translate-y-0.5 transition-colors transition-transform cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#F97316]/50"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Start Match</span>
            </button>
          </div>

          {/* Flat control-hint line */}
          <p className="mt-4 text-xs text-[#78716C] font-medium">
            Click card or press 1–0 to select · Space or Enter to lock · Esc to pause
          </p>
        </div>

        {/* Right: Live 4-Card Interactive Visual Showcase */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center">
          <div className="relative p-6 sm:p-8 rounded-3xl border-2 border-[#362F2B] bg-[#181513] tile-shadow-lg w-full max-w-md">
            <div className="grid grid-cols-2 gap-4 place-items-center">
              <div className="-rotate-2 hover:rotate-0 transition-transform duration-150">
                <GameCard type="rock" size="md" />
              </div>
              <div className="rotate-2 hover:rotate-0 transition-transform duration-150">
                <GameCard type="paper" size="md" />
              </div>
              <div className="rotate-1 hover:rotate-0 transition-transform duration-150">
                <GameCard type="scissors" size="md" />
              </div>
              <div className="-rotate-1 hover:rotate-0 transition-transform duration-150">
                <GameCard type="wildcard" size="md" />
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#2E2723] flex items-center justify-between text-xs text-[#A8A29E] font-medium tabular-nums">
              <span>3× Rock · 3× Paper · 3× Scissors</span>
              <span className="font-bold text-[#F97316]">+1 Wildcard</span>
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Bottom Rule Strip */}
      <footer className="w-full max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-[#78716C]">
        <span>Rock beats Scissors · Scissors beats Paper · Paper beats Rock</span>
        <span>Win = 1 pt · Draw = 0 pts · 10 Rounds</span>
      </footer>
    </div>
  );
};
