// Core game types for Mokshapatam. Presentation-agnostic: no strings meant for
// display, no audio/haptic concerns — just the shape of the game state and the
// event that describes a single turn's outcome.

/** Whose turn it is / who acted. The human is always `'player'`. */
export type Turn = 'player' | 'ai';

/** Overall game status. */
export type GameStatus = 'playing' | 'player_won' | 'ai_won';

/** What (if anything) moved the token after the dice step. */
export type Transport = 'none' | 'snake' | 'ladder';

/** The complete, serialisable game state. Never mutated in place by the engine. */
export interface GameState {
  /** Human token square. `START_SQUARE` (0) means "not yet on the board". */
  playerPosition: number;
  /** AI token square. `START_SQUARE` (0) means "not yet on the board". */
  aiPosition: number;
  /** Whose turn it is now. On a finished game this holds the winner. */
  currentTurn: Turn;
  status: GameStatus;
}

/**
 * A full description of one turn's outcome. The audio/haptic/UI layer can drive
 * an entire announcement from this object alone — it never needs to re-run any
 * board logic.
 */
export interface TurnEvent {
  /** Who took this turn. */
  actor: Turn;
  /** The dice value used, 1-6. */
  diceRoll: number;
  /** The token's square before this turn. */
  from: number;
  /**
   * The square reached by the dice alone, before any snake/ladder. On an
   * overshoot (dice would pass 100) this can exceed 100 — compare against
   * WIN_SQUARE to distinguish an exact landing from an overshoot.
   */
  landedOn: number;
  /** Whether a snake or ladder then moved the token. */
  transport: Transport;
  /** Destination of the snake/ladder, or `null` when `transport` is `'none'`. */
  transportTo: number | null;
  /** The token's final square after everything resolved this turn. */
  finalPosition: number;
  /** True if this turn ended the game for `actor`. */
  won: boolean;
}

/** Return shape of `takeTurn`: the next state plus a description of what happened. */
export interface TurnResult {
  newState: GameState;
  event: TurnEvent;
}
