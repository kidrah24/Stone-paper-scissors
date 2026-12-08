import { BaseSuit, Card, CardType, RoundOutcome, RoundRecord } from './types';

const SUITS: BaseSuit[] = ['rock', 'paper', 'scissors'];

/**
 * Creates a fresh 10-card deck: 3 Rock, 3 Paper, 3 Scissors, 1 Wildcard.
 */
export function createDeck(owner: 'player' | 'ai'): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (let i = 1; i <= 3; i++) {
      deck.push({
        id: `${owner}-${suit}-${i}`,
        type: suit,
      });
    }
  }
  deck.push({
    id: `${owner}-wildcard-1`,
    type: 'wildcard',
  });
  return deck;
}

/**
 * Resolves a played card into its active Rock/Paper/Scissors suit.
 * Wildcards randomly transform into Rock, Paper, or Scissors on reveal.
 */
export function resolveCardSuit(cardType: CardType): BaseSuit {
  if (cardType !== 'wildcard') {
    return cardType;
  }
  const index = Math.floor(Math.random() * SUITS.length);
  return SUITS[index];
}

/**
 * Standard Rock Paper Scissors outcome evaluation.
 */
export function evaluateRound(playerSuit: BaseSuit, aiSuit: BaseSuit): RoundOutcome {
  if (playerSuit === aiSuit) {
    return 'draw';
  }
  if (
    (playerSuit === 'rock' && aiSuit === 'scissors') ||
    (playerSuit === 'scissors' && aiSuit === 'paper') ||
    (playerSuit === 'paper' && aiSuit === 'rock')
  ) {
    return 'player';
  }
  return 'ai';
}

export function getCounterSuit(suit: BaseSuit): BaseSuit {
  if (suit === 'rock') return 'paper';
  if (suit === 'paper') return 'scissors';
  return 'rock';
}

export function getLosingSuit(suit: BaseSuit): BaseSuit {
  if (suit === 'rock') return 'scissors';
  if (suit === 'paper') return 'rock';
  return 'paper';
}

/**
 * Computes how many cards of each type remain in a player's 10-card deck
 * based strictly on completed round history.
 */
export function getRemainingCounts(
  history: RoundRecord[],
  side: 'player' | 'ai'
): Record<CardType, number> {
  const counts: Record<CardType, number> = {
    rock: 3,
    paper: 3,
    scissors: 3,
    wildcard: 1,
  };
  for (const record of history) {
    const played = side === 'player' ? record.playerCard : record.aiCard;
    if (counts[played] > 0) {
      counts[played] -= 1;
    }
  }
  return counts;
}

/**
 * Fair, non-cheating Adaptive AI opponent.
 * Receives ONLY its own remaining hand and completed round history.
 * Never accesses the player's current selection.
 */
export function selectAiCard(aiHand: Card[], history: RoundRecord[]): {
  card: Card;
  readLabel: string;
} {
  if (aiHand.length === 1) {
    return {
      card: aiHand[0],
      readLabel: 'Final card locked',
    };
  }

  const roundNumber = history.length + 1;
  const playerRemaining = getRemainingCounts(history, 'player');
  const totalPlayerRemaining =
    playerRemaining.rock +
    playerRemaining.paper +
    playerRemaining.scissors +
    playerRemaining.wildcard;

  // Base probability distribution from player's remaining deck
  // Wildcard contributes an equal 1/3 chance to each suit
  const prob: Record<BaseSuit, number> = {
    rock: 0,
    paper: 0,
    scissors: 0,
  };

  if (totalPlayerRemaining > 0) {
    for (const s of SUITS) {
      prob[s] =
        (playerRemaining[s] + playerRemaining.wildcard / 3) / totalPlayerRemaining;
    }
  } else {
    prob.rock = 1 / 3;
    prob.paper = 1 / 3;
    prob.scissors = 1 / 3;
  }

  let readLabel = 'Opening read · Balanced mix';

  if (history.length >= 1) {
    // 1. Frequency / Favoritism bias among suits the player still holds
    const playedCounts: Record<BaseSuit, number> = { rock: 0, paper: 0, scissors: 0 };
    history.forEach((r, idx) => {
      // Weight recent rounds higher
      const recencyWeight = 1 + idx * 0.25;
      if (r.playerCard !== 'wildcard') {
        playedCounts[r.playerCard] += recencyWeight;
      }
    });

    // Determine player's dominant tendency
    let topPlayedSuit: BaseSuit | null = null;
    let maxPlayedWeight = 0;
    for (const s of SUITS) {
      if (playedCounts[s] > maxPlayedWeight && (playerRemaining[s] > 0 || playerRemaining.wildcard > 0)) {
        maxPlayedWeight = playedCounts[s];
        topPlayedSuit = s;
      }
    }

    // 2. Behavioral Pattern Detection (Win-Stay / Lose-Shift / Repeat)
    const lastRound = history[history.length - 1];
    let winStayCount = 0;
    let winOpportunities = 0;
    let loseShiftCounterCount = 0;
    let loseOpportunities = 0;

    for (let i = 1; i < history.length; i++) {
      const prev = history[i - 1];
      const curr = history[i];
      if (prev.outcome === 'player') {
        winOpportunities++;
        if (curr.playerResolved === prev.playerResolved) {
          winStayCount++;
        }
      } else if (prev.outcome === 'ai') {
        loseOpportunities++;
        // Did player shift to counter what beat them?
        if (curr.playerResolved === getCounterSuit(prev.aiResolved)) {
          loseShiftCounterCount++;
        }
      }
    }

    // Apply adaptive modifiers scaled by how much data we have (stronger in rounds 3-10)
    const adaptationStrength = Math.min(0.45, history.length * 0.065);

    if (lastRound.outcome === 'player' && winOpportunities > 0 && winStayCount / winOpportunities >= 0.5) {
      // Player tends to repeat after winning
      const target = lastRound.playerResolved;
      if (playerRemaining[target] > 0 || playerRemaining.wildcard > 0) {
        prob[target] += adaptationStrength * 0.8;
        readLabel = 'Spotted win-stay habit';
      }
    } else if (
      lastRound.outcome === 'ai' &&
      loseOpportunities > 0 &&
      loseShiftCounterCount / loseOpportunities >= 0.5
    ) {
      // Player tends to chase the counter to AI's last card
      const predicted = getCounterSuit(lastRound.aiResolved);
      if (playerRemaining[predicted] > 0 || playerRemaining.wildcard > 0) {
        prob[predicted] += adaptationStrength * 0.8;
        readLabel = 'Anticipating counter-shift';
      }
    } else if (topPlayedSuit && history.length >= 2) {
      prob[topPlayedSuit] += adaptationStrength * 0.6;
      readLabel = `Tracking ${topPlayedSuit} preference`;
    }

    // Also zero-out impossible suits if player exhausted both that suit and their Wildcard
    if (playerRemaining.wildcard === 0) {
      for (const s of SUITS) {
        if (playerRemaining[s] === 0) {
          prob[s] = 0;
          readLabel = `Card counting · No ${s} left`;
        }
      }
    }

    // Normalize probabilities
    const sum = prob.rock + prob.paper + prob.scissors;
    if (sum > 0) {
      prob.rock /= sum;
      prob.paper /= sum;
      prob.scissors /= sum;
    } else {
      prob.rock = 1 / 3;
      prob.paper = 1 / 3;
      prob.scissors = 1 / 3;
    }
  }

  // Group AI hand by distinct card type so duplicate cards don't artificially skew selection
  const distinctTypes = Array.from(new Set(aiHand.map((c) => c.type)));

  // ~22% unpredictable exploration roll so AI isn't 100% deterministic
  const isUnpredictableRoll = Math.random() < 0.22;
  if (isUnpredictableRoll) {
    // Avoid playing wildcard too early on a pure random roll unless past round 5
    const pool =
      roundNumber < 5 && distinctTypes.length > 1
        ? distinctTypes.filter((t) => t !== 'wildcard')
        : distinctTypes;
    const pickedType = pool[Math.floor(Math.random() * pool.length)];
    const card = aiHand.find((c) => c.type === pickedType)!;
    return {
      card,
      readLabel: 'Mixing tempo unpredictably',
    };
  }

  // Compute Expected Value for each available distinct card type
  const scores: { type: CardType; ev: number }[] = distinctTypes.map((type) => {
    if (type === 'wildcard') {
      // Wildcard has 0 base EV on average, plus a tactical bonus in late/clutch rounds
      const aiScore = history.filter((r) => r.outcome === 'ai').length;
      const playerScore = history.filter((r) => r.outcome === 'player').length;
      const isTrailing = aiScore < playerScore;
      const lateBonus = roundNumber >= 7 ? 0.12 : -0.18;
      const clutchBonus = isTrailing && roundNumber >= 5 ? 0.14 : 0;
      return { type, ev: lateBonus + clutchBonus };
    }

    const beats = getLosingSuit(type);
    const losesTo = getCounterSuit(type);
    let ev = prob[beats] - prob[losesTo];

    // Slight conservation penalty if AI only has 1 of this suit left early on
    const aiCountOfSuit = aiHand.filter((c) => c.type === type).length;
    if (aiCountOfSuit === 1 && roundNumber <= 6) {
      ev -= 0.08;
    }

    return { type, ev };
  });

  // Softmax selection over EVs (temperature = 0.28 gives smart weighting with natural variation)
  const temperature = 0.28;
  const maxEv = Math.max(...scores.map((s) => s.ev));
  const weights = scores.map((s) => Math.exp((s.ev - maxEv) / temperature));
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);

  let roll = Math.random() * totalWeight;
  let chosenType = scores[0].type;
  for (let i = 0; i < scores.length; i++) {
    roll -= weights[i];
    if (roll <= 0) {
      chosenType = scores[i].type;
      break;
    }
  }

  const chosenCard = aiHand.find((c) => c.type === chosenType)!;
  return {
    card: chosenCard,
    readLabel,
  };
}
