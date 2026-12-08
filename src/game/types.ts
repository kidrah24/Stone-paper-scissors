export type BaseSuit = 'rock' | 'paper' | 'scissors';
export type CardType = BaseSuit | 'wildcard';

export interface Card {
  id: string;
  type: CardType;
}

export type RoundOutcome = 'player' | 'ai' | 'draw';

export interface RoundRecord {
  round: number;
  playerCard: CardType;
  playerResolved: BaseSuit;
  aiCard: CardType;
  aiResolved: BaseSuit;
  outcome: RoundOutcome;
}

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type RoundPhase = 'SELECTING' | 'LOCKED' | 'REVEALED';

export interface LifetimeStats {
  matchesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  bestScore: number;
  currentStreak: number;
}
