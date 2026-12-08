import React from 'react';
import { RotateCcw, Play, Home, Trophy, Minus } from 'lucide-react';
import { RoundRecord } from '../game/types';
import { SuitIcon } from './SuitIcon';
import { CARD_META } from './GameCard';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onQuitToTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onQuitToTitle,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-sm rounded-3xl border-2 border-[#362F2B] bg-[#181513] tile-shadow-lg p-6 flex flex-col gap-5 text-[#FAF7F2]">
        <div>
          <h2 id="pause-title" className="font-display text-2xl font-extrabold text-white">
            Match Paused
          </h2>
          <p className="text-sm text-[#A8A29E] mt-1">
            Your current 10-round deck state is preserved.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border-2 border-black bg-[#EA580C] hover:bg-[#DC2626] text-white font-display font-bold tile-shadow-sm active:translate-y-0.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Resume Match</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border-2 border-[#362F2B] bg-[#221E1B] hover:border-[#F97316] text-white font-display font-bold tile-shadow-sm active:translate-y-0.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 text-[#F97316]" />
            <span>Restart Match</span>
          </button>

          <button
            type="button"
            onClick={onQuitToTitle}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border-2 border-[#2E2723] bg-[#12100E] hover:border-[#DC2626] text-[#A8A29E] hover:text-white font-display font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            <span>Title Screen</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  playerScore: number;
  aiScore: number;
  history: RoundRecord[];
  onPlayAgain: () => void;
  onQuitToTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  playerScore,
  aiScore,
  history,
  onPlayAgain,
  onQuitToTitle,
}) => {
  const draws = history.filter((r) => r.outcome === 'draw').length;
  const result: 'win' | 'loss' | 'draw' =
    playerScore > aiScore ? 'win' : playerScore < aiScore ? 'loss' : 'draw';

  const heading =
    result === 'win' ? 'Victory' : result === 'loss' ? 'Defeat' : 'Match Drawn';

  const subtitle =
    result === 'win'
      ? 'You outplayed the adaptive AI across 10 rounds.'
      : result === 'loss'
        ? 'The AI adapted faster across the 10-round match.'
        : 'All 10 cards played to an even stalemate.';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-title"
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg rounded-3xl border-2 border-[#362F2B] bg-[#181513] tile-shadow-lg p-6 sm:p-7 flex flex-col gap-5 max-h-[92vh] overflow-y-auto text-[#FAF7F2]">
        {/* Outcome Banner */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div
                className={`w-10 h-10 rounded-xl border-2 border-black flex items-center justify-center ${
                  result === 'win'
                    ? 'bg-[#EA580C] text-white'
                    : result === 'loss'
                      ? 'bg-[#DC2626] text-white'
                      : 'bg-[#26211E] text-white'
                }`}
              >
                {result === 'draw' ? <Minus className="w-5 h-5" /> : <Trophy className="w-5 h-5" />}
              </div>
              <h2 id="gameover-title" className="font-display text-3xl font-extrabold text-white">
                {heading}
              </h2>
            </div>
            <p className="text-sm text-[#A8A29E] mt-1.5">{subtitle}</p>
          </div>
        </div>

        {/* Scoreboard Summary */}
        <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl border-2 border-[#362F2B] bg-[#12100E] text-center tabular-nums">
          <div>
            <div className="text-xs font-semibold text-[#A8A29E]">You</div>
            <div className="font-display text-3xl font-extrabold text-[#F97316] mt-0.5">
              {playerScore}
            </div>
          </div>
          <div className="border-x border-[#2E2723]">
            <div className="text-xs font-semibold text-[#A8A29E]">Draws</div>
            <div className="font-display text-3xl font-extrabold text-white mt-0.5">
              {draws}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold text-[#A8A29E]">Opponent</div>
            <div className="font-display text-3xl font-extrabold text-[#EF4444] mt-0.5">
              {aiScore}
            </div>
          </div>
        </div>

        {/* 10-Round Recap Grid */}
        <div>
          <h3 className="font-display font-bold text-sm text-white mb-2">
            10-Round Breakdown
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {history.map((r) => {
              const borderClass =
                r.outcome === 'player'
                  ? 'border-[#F97316] bg-[#261810]'
                  : r.outcome === 'ai'
                    ? 'border-[#DC2626] bg-[#261212]'
                    : 'border-[#362F2B] bg-[#12100E]';
              return (
                <div
                  key={r.round}
                  className={`rounded-xl border-2 p-2 flex flex-col items-center gap-1 text-xs tabular-nums ${borderClass}`}
                >
                  <span className="font-mono font-bold text-[10px] text-[#A8A29E]">
                    R{r.round}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="bg-white rounded p-0.5 inline-flex">
                      <SuitIcon type={r.playerResolved} className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] text-[#78716C]">vs</span>
                    <span className="bg-white rounded p-0.5 inline-flex">
                      <SuitIcon type={r.aiResolved} className="w-4 h-4" />
                    </span>
                  </div>
                  <span className="font-bold text-[10px] text-white">
                    {r.outcome === 'player' ? 'Win' : r.outcome === 'ai' ? 'Loss' : 'Draw'}
                    {(r.playerCard === 'wildcard' || r.aiCard === 'wildcard') && (
                      <span className="text-[#F97316]">
                        {' '}
                        ({r.playerCard === 'wildcard' ? `W→${CARD_META[r.playerResolved].short}` : ''}
                        {r.playerCard === 'wildcard' && r.aiCard === 'wildcard' ? '/' : ''}
                        {r.aiCard === 'wildcard' ? `AI W→${CARD_META[r.aiResolved].short}` : ''})
                      </span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border-2 border-black bg-[#EA580C] hover:bg-[#DC2626] text-white font-display font-bold tile-shadow-sm active:translate-y-0.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            onClick={onQuitToTitle}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border-2 border-[#362F2B] bg-[#221E1B] hover:border-[#F97316] text-white font-display font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            <span>Title Screen</span>
          </button>
        </div>
      </div>
    </div>
  );
};
