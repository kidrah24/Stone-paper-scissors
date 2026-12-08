/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Pause, Volume2, VolumeX, Lock, History, X } from 'lucide-react';
import {
  Card,
  GameState,
  LifetimeStats,
  RoundPhase,
  RoundRecord,
} from './game/types';
import {
  createDeck,
  evaluateRound,
  resolveCardSuit,
  selectAiCard,
} from './game/engine';
import { sound } from './game/sound';
import { TitleScreen } from './components/TitleScreen';
import { GameCard, CARD_META } from './components/GameCard';
import { MatchLedger } from './components/MatchLedger';
import { GameOverModal, PauseModal } from './components/MatchModal';

const STATS_STORAGE_KEY = 'dubdub_rps_stats_v1';

const DEFAULT_STATS: LifetimeStats = {
  matchesPlayed: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  bestScore: 0,
  currentStreak: 0,
};

function loadStats(): LifetimeStats {
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<LifetimeStats>;
    return {
      matchesPlayed: parsed.matchesPlayed ?? 0,
      wins: parsed.wins ?? 0,
      losses: parsed.losses ?? 0,
      draws: parsed.draws ?? 0,
      bestScore: parsed.bestScore ?? 0,
      currentStreak: parsed.currentStreak ?? 0,
    };
  } catch {
    return DEFAULT_STATS;
  }
}

function saveStats(stats: LifetimeStats) {
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage errors
  }
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [roundPhase, setRoundPhase] = useState<RoundPhase>('SELECTING');

  const [playerHand, setPlayerHand] = useState<Card[]>(() => createDeck('player'));
  const [aiHand, setAiHand] = useState<Card[]>(() => createDeck('ai'));

  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [lockedPlayerCard, setLockedPlayerCard] = useState<Card | null>(null);

  // AI secretly commits its choice at the start of each round, strictly independent of player input
  const [committedAiPick, setCommittedAiPick] = useState<{
    card: Card;
    readLabel: string;
  } | null>(null);

  const [history, setHistory] = useState<RoundRecord[]>([]);
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [lastRoundResult, setLastRoundResult] = useState<RoundRecord | null>(null);
  const [aiInsight, setAiInsight] = useState<string>('Opening read · Balanced mix');

  const [muted, setMuted] = useState<boolean>(() => sound.isMuted());
  const [stats, setStats] = useState<LifetimeStats>(() => loadStats());
  const [mobileLedgerOpen, setMobileLedgerOpen] = useState(false);

  const revealTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const toggleMute = useCallback(() => {
    const next = !muted;
    sound.setMuted(next);
    setMuted(next);
  }, [muted]);

  const prepareAiForRound = useCallback((nextAiHand: Card[], nextHistory: RoundRecord[]) => {
    const pick = selectAiCard(nextAiHand, nextHistory);
    setCommittedAiPick(pick);
  }, []);

  const startNewMatch = useCallback(() => {
    clearTimers();
    const freshPlayerHand = createDeck('player');
    const freshAiHand = createDeck('ai');
    setPlayerHand(freshPlayerHand);
    setAiHand(freshAiHand);
    setSelectedCardId(null);
    setLockedPlayerCard(null);
    setHistory([]);
    setPlayerScore(0);
    setAiScore(0);
    setLastRoundResult(null);
    setAiInsight('Opening read · Balanced mix');
    setRoundPhase('SELECTING');
    setMobileLedgerOpen(false);
    prepareAiForRound(freshAiHand, []);
    setGameState('PLAYING');
    sound.selectCard();
  }, [clearTimers, prepareAiForRound]);

  const lockSelection = useCallback(
    (explicitCard?: Card) => {
      if (gameState !== 'PLAYING' || roundPhase !== 'SELECTING') return;

      const cardToPlay =
        explicitCard ?? playerHand.find((c) => c.id === selectedCardId) ?? null;
      if (!cardToPlay || !committedAiPick) return;

      clearTimers();
      setLockedPlayerCard(cardToPlay);
      setRoundPhase('LOCKED');
      sound.lockIn();

      const aiCard = committedAiPick.card;
      const readLabel = committedAiPick.readLabel;

      revealTimerRef.current = window.setTimeout(() => {
        revealTimerRef.current = null;

        // Simultaneous reveal & Wildcard random transformation
        const playerResolved = resolveCardSuit(cardToPlay.type);
        const aiResolved = resolveCardSuit(aiCard.type);
        const outcome = evaluateRound(playerResolved, aiResolved);

        const record: RoundRecord = {
          round: history.length + 1,
          playerCard: cardToPlay.type,
          playerResolved,
          aiCard: aiCard.type,
          aiResolved,
          outcome,
        };

        // Discard played cards from both hands
        setPlayerHand((prev) => prev.filter((c) => c.id !== cardToPlay.id));
        setAiHand((prev) => prev.filter((c) => c.id !== aiCard.id));
        setHistory((prev) => [...prev, record]);
        setLastRoundResult(record);
        setAiInsight(readLabel);

        if (outcome === 'player') {
          setPlayerScore((s) => s + 1);
        } else if (outcome === 'ai') {
          setAiScore((s) => s + 1);
        }

        setRoundPhase('REVEALED');
        sound.revealFlip();

        if (cardToPlay.type === 'wildcard' || aiCard.type === 'wildcard') {
          window.setTimeout(() => sound.wildcardTransform(), 100);
        }

        window.setTimeout(() => {
          if (outcome === 'player') sound.roundWin();
          else if (outcome === 'ai') sound.roundLose();
          else sound.roundDraw();
        }, 160);
      }, 420);
    },
    [
      clearTimers,
      committedAiPick,
      gameState,
      history.length,
      playerHand,
      roundPhase,
      selectedCardId,
    ]
  );

  const advanceRound = useCallback(() => {
    if (gameState !== 'PLAYING' || roundPhase !== 'REVEALED') return;

    // If all 10 rounds are completed, end match and persist lifetime stats
    if (history.length >= 10) {
      const finalPlayerScore = playerScore;
      const finalAiScore = aiScore;
      const didWin = finalPlayerScore > finalAiScore;
      const didDraw = finalPlayerScore === finalAiScore;

      const updated: LifetimeStats = {
        matchesPlayed: stats.matchesPlayed + 1,
        wins: stats.wins + (didWin ? 1 : 0),
        losses: stats.losses + (!didWin && !didDraw ? 1 : 0),
        draws: stats.draws + (didDraw ? 1 : 0),
        bestScore: Math.max(stats.bestScore, finalPlayerScore),
        currentStreak: didWin ? stats.currentStreak + 1 : 0,
      };
      setStats(updated);
      saveStats(updated);
      setGameState('GAME_OVER');

      if (didWin) sound.matchVictory();
      else if (!didDraw) sound.matchDefeat();
      else sound.roundDraw();
      return;
    }

    // Prepare next round
    setSelectedCardId(null);
    setLockedPlayerCard(null);
    setLastRoundResult(null);
    setRoundPhase('SELECTING');
    prepareAiForRound(aiHand, history);
  }, [
    aiHand,
    aiScore,
    gameState,
    history,
    playerScore,
    prepareAiForRound,
    roundPhase,
    stats,
  ]);

  // Automatically advance to the next round (or Game Over after Round 10) after reveal
  useEffect(() => {
    if (gameState !== 'PLAYING' || roundPhase !== 'REVEALED') {
      return;
    }
    const delay = history.length >= 10 ? 1500 : 1300;
    const timerId = window.setTimeout(() => {
      advanceRound();
    }, delay);
    return () => window.clearTimeout(timerId);
  }, [gameState, roundPhase, history.length, advanceRound]);

  const handleSelectCard = useCallback(
    (card: Card) => {
      if (gameState !== 'PLAYING' || roundPhase !== 'SELECTING') return;
      if (selectedCardId === card.id) {
        lockSelection(card);
        return;
      }
      setSelectedCardId(card.id);
      sound.selectCard();
    },
    [gameState, lockSelection, roundPhase, selectedCardId]
  );

  // Keyboard shortcuts for crisp responsive play
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (
        (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) &&
        (e.key === ' ' || e.key === 'Enter')
      ) {
        return;
      }

      if (gameState === 'TITLE_MENU') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startNewMatch();
        }
        return;
      }

      if (e.key === 'Escape') {
        if (gameState === 'PLAYING') {
          e.preventDefault();
          if (mobileLedgerOpen) {
            setMobileLedgerOpen(false);
          } else {
            clearTimers();
            if (roundPhase === 'LOCKED') {
              setRoundPhase('SELECTING');
              setLockedPlayerCard(null);
            }
            setGameState('PAUSED');
          }
        } else if (gameState === 'PAUSED') {
          e.preventDefault();
          setGameState('PLAYING');
        }
        return;
      }

      if (gameState !== 'PLAYING') return;

      if (roundPhase === 'SELECTING') {
        if (/^[0-9]$/.test(e.key)) {
          const idx = e.key === '0' ? 9 : Number(e.key) - 1;
          if (idx < playerHand.length) {
            e.preventDefault();
            const card = playerHand[idx];
            setSelectedCardId(card.id);
            sound.selectCard();
          }
          return;
        }

        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          if (playerHand.length === 0) return;
          e.preventDefault();
          const currentIdx = playerHand.findIndex((c) => c.id === selectedCardId);
          const delta = e.key === 'ArrowRight' ? 1 : -1;
          const nextIdx =
            currentIdx === -1
              ? 0
              : (currentIdx + delta + playerHand.length) % playerHand.length;
          setSelectedCardId(playerHand[nextIdx].id);
          sound.selectCard();
          return;
        }

        if ((e.key === ' ' || e.key === 'Enter') && selectedCardId) {
          e.preventDefault();
          lockSelection();
          return;
        }
      }

      if (roundPhase === 'REVEALED' && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        advanceRound();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    advanceRound,
    clearTimers,
    gameState,
    lockSelection,
    mobileLedgerOpen,
    playerHand,
    roundPhase,
    selectedCardId,
    startNewMatch,
  ]);

  if (gameState === 'TITLE_MENU') {
    return (
      <TitleScreen
        stats={stats}
        muted={muted}
        onToggleMute={toggleMute}
        onStartMatch={startNewMatch}
      />
    );
  }

  const currentRoundDisplay = Math.min(
    10,
    roundPhase === 'REVEALED' ? history.length : history.length + 1
  );
  const selectedCard = playerHand.find((c) => c.id === selectedCardId) ?? null;

  return (
    <div className="min-h-screen w-full board-grid-bg flex flex-col text-[#FAF7F2]">
      {/* Top Perimeter HUD */}
      <header className="w-full border-b-2 border-[#362F2B] bg-[#141210] px-4 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Left: DUBDUB Wordmark & Round */}
          <div className="flex items-center gap-4 min-w-0">
            <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-white whitespace-nowrap shrink-0">
              DUB<span className="text-[#F97316]">DUB</span>
            </span>
            <span className="text-xs sm:text-sm font-mono font-bold text-[#A8A29E] tabular-nums whitespace-nowrap shrink-0">
              Round {currentRoundDisplay} / 10
            </span>
          </div>

          {/* Center: High-Contrast Scoreboard */}
          <div
            aria-label="Match Score"
            className="flex items-center gap-3 sm:gap-5 px-3 sm:px-5 py-1 rounded-xl border-2 border-[#362F2B] bg-[#0D0C0B] tabular-nums shrink-0"
          >
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-[#A8A29E]">You</span>
              <span className="font-display text-lg sm:text-xl font-extrabold text-[#F97316]">
                {playerScore}
              </span>
            </div>
            <span className="text-xs font-bold text-[#57534E]">:</span>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-lg sm:text-xl font-extrabold text-[#EF4444]">
                {aiScore}
              </span>
              <span className="text-xs font-semibold text-[#A8A29E]">AI</span>
            </div>
          </div>

          {/* Right: Utility Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileLedgerOpen(true)}
              aria-label="Open match ledger"
              className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border-2 border-[#362F2B] bg-[#181513] hover:border-[#F97316] text-white text-xs font-semibold cursor-pointer"
            >
              <History className="w-4 h-4 text-[#F97316]" />
              <span className="hidden sm:inline">Log</span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border-2 border-[#362F2B] bg-[#181513] hover:border-[#F97316] text-white cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-[#EF4444]" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#F97316]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                clearTimers();
                if (roundPhase === 'LOCKED') {
                  setRoundPhase('SELECTING');
                  setLockedPlayerCard(null);
                }
                setGameState('PAUSED');
              }}
              aria-label="Pause match"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-[#362F2B] bg-[#181513] hover:border-[#F97316] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Pause className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Pause</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Playfield + Ledger */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 flex gap-6 items-stretch">
        {/* Left/Center Table Zone */}
        <div className="flex-1 flex flex-col justify-between gap-4 min-w-0">
          {/* 1. Opponent Hand Zone (Top) */}
          <section aria-label="Opponent Hand" className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#A8A29E] tabular-nums">
              <span>Opponent Deck ({aiHand.length} left)</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#FAF7F2]">
                {roundPhase === 'SELECTING'
                  ? 'Opponent ready'
                  : roundPhase === 'LOCKED'
                    ? 'Revealing simultaneously'
                    : aiInsight}
              </span>
            </div>

            {/* Face-down hidden opponent cards */}
            <div className="flex items-center justify-center flex-wrap gap-1.5 sm:gap-2 min-h-[54px]">
              {aiHand.map((card) => (
                <motion.div
                  key={card.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.16 }}
                >
                  <div
                    className="w-7 h-10 sm:w-9 sm:h-12 rounded-lg border-2 border-[#F97316] bg-[#181513] tile-shadow-sm flex items-center justify-center"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(45deg, rgba(220,38,38,0.45) 0px, rgba(220,38,38,0.45) 4px, transparent 4px, transparent 8px)',
                    }}
                    aria-hidden="true"
                  >
                    <div className="w-2.5 h-2.5 rounded-sm bg-[#F97316] border border-black rotate-45" />
                  </div>
                </motion.div>
              ))}
              {aiHand.length === 0 && (
                <span className="text-xs text-[#78716C] italic">All 10 cards played</span>
              )}
            </div>
          </section>

          {/* 2. Center Battle Arena */}
          <section
            aria-label="Battle Arena"
            className="my-auto py-2 flex flex-col items-center justify-center gap-5"
          >
            {/* Card Duel Slots */}
            <div className="flex items-center justify-center gap-5 sm:gap-10">
              {/* Player Battle Slot */}
              <div className="flex flex-col items-center gap-2">
                <span className="text-xs font-display font-bold text-[#F97316]">
                  Your Play
                </span>

                <div className="perspective-1000">
                  <AnimatePresence mode="wait">
                    {roundPhase === 'SELECTING' && (
                      <motion.div
                        key={selectedCard ? `preview-${selectedCard.id}` : 'empty-player'}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.15 }}
                      >
                        {selectedCard ? (
                          <GameCard type={selectedCard.type} size="lg" />
                        ) : (
                          <div className="w-[128px] sm:w-[148px] h-[178px] sm:h-[206px] rounded-2xl border-2 border-dashed border-[#362F2B] bg-[#141210]/80 flex flex-col items-center justify-center p-4 text-center">
                            <span className="text-xs font-semibold text-[#A8A29E]">
                              Pick a card from your hand below
                            </span>
                          </div>
                        )}
                      </motion.div>
                    )}

                    {roundPhase === 'LOCKED' && (
                      <motion.div
                        key="locked-player"
                        initial={{ scale: 0.94, opacity: 0.8 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.15 }}
                      >
                        <GameCard type="rock" faceDown size="lg" />
                      </motion.div>
                    )}

                    {roundPhase === 'REVEALED' && lastRoundResult && (
                      <motion.div
                        key={`revealed-player-${lastRoundResult.round}`}
                        initial={{ rotateY: 90, scale: 0.94 }}
                        animate={{ rotateY: 0, scale: 1 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <GameCard
                          type={lastRoundResult.playerCard}
                          resolvedSuit={
                            lastRoundResult.playerCard === 'wildcard'
                              ? lastRoundResult.playerResolved
                              : undefined
                          }
                          winnerState={
                            lastRoundResult.outcome === 'player'
                              ? 'win'
                              : lastRoundResult.outcome === 'ai'
                                ? 'lose'
                                : 'draw'
                          }
                          size="lg"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Center VS Marker */}
              <div className="flex flex-col items-center justify-center pt-5">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl border-2 border-[#DC2626] bg-[#181513] tile-shadow-sm flex items-center justify-center font-display font-extrabold text-sm sm:text-base text-[#F97316]">
                  VS
                </div>
              </div>

              {/* Opponent Battle Slot */}
              <div className="flex flex-col items-center gap-2">
                <span className="text-xs font-display font-bold text-[#EF4444]">
                  Opponent
                </span>

                <div className="perspective-1000">
                  <AnimatePresence mode="wait">
                    {roundPhase === 'SELECTING' && (
                      <motion.div
                        key="ai-ready"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <GameCard type="rock" faceDown size="lg" className="opacity-95" />
                      </motion.div>
                    )}

                    {roundPhase === 'LOCKED' && (
                      <motion.div
                        key="locked-ai"
                        initial={{ scale: 0.94, opacity: 0.8 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.15 }}
                      >
                        <GameCard type="rock" faceDown size="lg" />
                      </motion.div>
                    )}

                    {roundPhase === 'REVEALED' && lastRoundResult && (
                      <motion.div
                        key={`revealed-ai-${lastRoundResult.round}`}
                        initial={{ rotateY: -90, scale: 0.94 }}
                        animate={{ rotateY: 0, scale: 1 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <GameCard
                          type={lastRoundResult.aiCard}
                          resolvedSuit={
                            lastRoundResult.aiCard === 'wildcard'
                              ? lastRoundResult.aiResolved
                              : undefined
                          }
                          winnerState={
                            lastRoundResult.outcome === 'ai'
                              ? 'win'
                              : lastRoundResult.outcome === 'player'
                                ? 'lose'
                                : 'draw'
                          }
                          size="lg"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Action / Outcome Control Bar */}
            <div className="min-h-[60px] flex flex-col items-center justify-center gap-2">
              {roundPhase === 'SELECTING' && (
                <button
                  type="button"
                  disabled={!selectedCard}
                  onClick={() => lockSelection()}
                  className={`inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl border-2 border-black font-display font-bold text-base transition-transform transition-colors whitespace-nowrap ${
                    selectedCard
                      ? 'bg-[#EA580C] hover:bg-[#DC2626] text-white tile-shadow cursor-pointer active:translate-y-0.5'
                      : 'bg-[#1F1B18] border-[#362F2B] text-[#78716C] cursor-not-allowed'
                  }`}
                >
                  <Lock className="w-4 h-4" />
                  <span>
                    {selectedCard
                      ? `Lock ${CARD_META[selectedCard.type].label}`
                      : 'Select a Card'}
                  </span>
                </button>
              )}

              {roundPhase === 'LOCKED' && (
                <div className="px-5 py-2.5 rounded-xl border-2 border-[#362F2B] bg-[#181513] font-display font-bold text-sm text-[#F97316] tile-shadow-sm">
                  {lockedPlayerCard?.type === 'wildcard'
                    ? 'Locking Wildcard & revealing...'
                    : 'Revealing both cards...'}
                </div>
              )}

              {roundPhase === 'REVEALED' && lastRoundResult && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16 }}
                  className="flex flex-wrap items-center justify-center gap-3"
                >
                  <div
                    className={`px-4 py-2 rounded-xl border-2 font-display font-bold text-sm tabular-nums ${
                      lastRoundResult.outcome === 'player'
                        ? 'border-[#F97316] bg-[#2A1810] text-[#F97316]'
                        : lastRoundResult.outcome === 'ai'
                          ? 'border-[#DC2626] bg-[#281212] text-[#EF4444]'
                          : 'border-[#362F2B] bg-[#181513] text-[#FAF7F2]'
                    }`}
                  >
                    {lastRoundResult.outcome === 'player'
                      ? `You win Round ${lastRoundResult.round} (+1 pt)`
                      : lastRoundResult.outcome === 'ai'
                        ? `Opponent wins Round ${lastRoundResult.round} (+1 pt)`
                        : `Round ${lastRoundResult.round} Draw (0 pts)`}
                  </div>

                  <span className="text-xs font-medium text-[#A8A29E] whitespace-nowrap">
                    {history.length >= 10 ? 'Finishing match...' : 'Starting next round...'}
                  </span>
                </motion.div>
              )}
            </div>
          </section>

          {/* 3. Player Hand Zone (Bottom) */}
          <section aria-label="Your Hand" className="flex flex-col items-center gap-2.5 pt-1">
            <div className="flex items-center justify-between w-full max-w-4xl px-1 text-xs text-[#A8A29E] font-medium tabular-nums">
              <span>Your Hand ({playerHand.length} left)</span>
              <span className="hidden sm:inline text-[#78716C]">
                Click once to select, click again or press Space to lock
              </span>
            </div>

            <div className="flex items-end justify-center flex-wrap gap-2 sm:gap-2.5 min-h-[146px]">
              <AnimatePresence>
                {playerHand.map((card, index) => (
                  <motion.div
                    key={card.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.85, y: -16 }}
                    transition={{ duration: 0.16 }}
                  >
                    <GameCard
                      type={card.type}
                      size="md"
                      selected={
                        roundPhase === 'SELECTING' && selectedCardId === card.id
                      }
                      disabled={roundPhase !== 'SELECTING'}
                      shortcutKey={index === 9 ? '0' : String(index + 1)}
                      onClick={() => handleSelectCard(card)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </section>
        </div>

        {/* Desktop Side Match Ledger */}
        <div className="hidden lg:block w-72 shrink-0">
          <MatchLedger history={history} currentRound={history.length + 1} />
        </div>
      </main>

      {/* Mobile / Tablet Match Ledger Slide-Over */}
      {mobileLedgerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Match Ledger"
          className="fixed inset-0 z-40 bg-black/70 flex justify-end lg:hidden"
          onClick={() => setMobileLedgerOpen(false)}
        >
          <div
            className="w-full max-w-xs h-full bg-[#0D0C0B] p-4 overflow-y-auto border-l-2 border-[#362F2B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-display font-bold text-base text-white">
                Match Ledger
              </span>
              <button
                type="button"
                onClick={() => setMobileLedgerOpen(false)}
                aria-label="Close match ledger"
                className="w-8 h-8 rounded-lg border-2 border-[#362F2B] bg-[#181513] text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <MatchLedger history={history} currentRound={history.length + 1} />
          </div>
        </div>
      )}

      {/* Pause Modal */}
      {gameState === 'PAUSED' && (
        <PauseModal
          onResume={() => setGameState('PLAYING')}
          onRestart={startNewMatch}
          onQuitToTitle={() => {
            clearTimers();
            setGameState('TITLE_MENU');
          }}
        />
      )}

      {/* Game Over Modal */}
      {gameState === 'GAME_OVER' && (
        <GameOverModal
          playerScore={playerScore}
          aiScore={aiScore}
          history={history}
          onPlayAgain={startNewMatch}
          onQuitToTitle={() => setGameState('TITLE_MENU')}
        />
      )}
    </div>
  );
}
