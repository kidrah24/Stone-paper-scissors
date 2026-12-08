import React from 'react';
import { CardType, RoundRecord } from '../game/types';
import { getRemainingCounts } from '../game/engine';
import { CARD_META } from './GameCard';
import { SuitIcon } from './SuitIcon';

interface MatchLedgerProps {
  history: RoundRecord[];
  currentRound: number;
}

const TRACKED_TYPES: CardType[] = ['rock', 'paper', 'scissors', 'wildcard'];

export const MatchLedger: React.FC<MatchLedgerProps> = ({ history, currentRound }) => {
  const aiRemaining = getRemainingCounts(history, 'ai');
  const playerRemaining = getRemainingCounts(history, 'player');

  return (
    <aside
      aria-label="Match Ledger"
      className="w-full rounded-2xl border-2 border-[#362F2B] bg-[#181513] tile-shadow p-4 flex flex-col gap-4 text-[#FAF7F2]"
    >
      {/* Opponent Remaining Deck Tracker (strictly derived from revealed rounds) */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display font-bold text-sm text-white">
            Opponent Remaining
          </h2>
          <span className="text-xs font-mono font-bold text-[#F97316] tabular-nums">
            {10 - history.length}/10
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {TRACKED_TYPES.map((type) => {
            const count = aiRemaining[type];
            const meta = CARD_META[type];
            return (
              <div
                key={type}
                className={`rounded-xl border border-black p-1.5 flex flex-col items-center gap-0.5 transition-opacity ${
                  count === 0 ? 'opacity-30 bg-[#26211E]' : meta.bg
                }`}
              >
                <SuitIcon type={type} className="w-5 h-5" />
                <span
                  className={`text-[11px] font-mono font-bold tabular-nums ${
                    count === 0 ? 'text-[#A8A29E]' : 'text-[#141210]'
                  }`}
                >
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Your Remaining Summary */}
      <div className="pt-3 border-t border-[#2E2723]">
        <div className="flex items-center justify-between text-xs text-[#A8A29E] font-medium tabular-nums">
          <span>Your Deck Left</span>
          <span className="text-white font-mono">
            R:{playerRemaining.rock} P:{playerRemaining.paper} S:{playerRemaining.scissors} W:{playerRemaining.wildcard}
          </span>
        </div>
      </div>

      {/* 10-Round History List */}
      <div className="pt-3 border-t border-[#2E2723]">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display font-bold text-sm text-white">
            Round Log
          </h2>
          <span className="text-xs text-[#A8A29E] tabular-nums">
            {history.length}/10 played
          </span>
        </div>

        <div className="flex flex-col gap-1.5 max-h-[280px] overflow-y-auto pr-0.5">
          {Array.from({ length: 10 }, (_, idx) => {
            const roundNum = idx + 1;
            const record = history[idx];
            const isCurrent = !record && roundNum === currentRound;

            if (!record) {
              return (
                <div
                  key={roundNum}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs tabular-nums ${
                    isCurrent
                      ? 'bg-[#2A1810] border border-[#F97316] text-[#F97316] font-semibold'
                      : 'bg-[#12100E] text-[#57534E]'
                  }`}
                >
                  <span>R{roundNum}</span>
                  <span>{isCurrent ? 'In Progress' : '—'}</span>
                </div>
              );
            }

            const outcomeText =
              record.outcome === 'player'
                ? '+1 You'
                : record.outcome === 'ai'
                  ? '+1 AI'
                  : 'Draw';
            const outcomeColor =
              record.outcome === 'player'
                ? 'text-[#F97316] font-bold'
                : record.outcome === 'ai'
                  ? 'text-[#EF4444] font-bold'
                  : 'text-[#A8A29E] font-medium';

            return (
              <div
                key={roundNum}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#221E1B] border border-[#362F2B] text-xs tabular-nums"
              >
                <span className="font-mono font-bold text-[#A8A29E] w-7">
                  R{roundNum}
                </span>

                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 font-semibold text-white">
                    <span className="bg-white rounded p-0.5 inline-flex">
                      <SuitIcon type={record.playerResolved} className="w-3.5 h-3.5" />
                    </span>
                    {record.playerCard === 'wildcard' ? 'W→' : ''}
                    {CARD_META[record.playerResolved].short}
                  </span>
                  <span className="text-[#78716C]">vs</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-white">
                    {record.aiCard === 'wildcard' ? 'W→' : ''}
                    {CARD_META[record.aiResolved].short}
                    <span className="bg-white rounded p-0.5 inline-flex">
                      <SuitIcon type={record.aiResolved} className="w-3.5 h-3.5" />
                    </span>
                  </span>
                </div>

                <span className={`w-14 text-right ${outcomeColor}`}>
                  {outcomeText}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
