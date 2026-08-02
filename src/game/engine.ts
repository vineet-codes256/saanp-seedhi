// Core game engine for Mokshapatam.
//
// `takeTurn` is a pure reducer: given a state and a dice value it returns the
// next state plus an event describing what happened. It performs no I/O and
// never mutates its input, so it is fully deterministic and unit-testable.
//
// `rollDice` is the single deliberately-impure function. It is kept separate so
// randomness can be injected at the call site and out of the reducer.

import type { GameState, Transport, Turn, TurnEvent, TurnResult } from './types.ts';
import { SNAKES_AND_LADDERS, START_SQUARE, WIN_SQUARE } from './board.ts';

/** Fresh game: both tokens off the board, human to move first. */
export function createInitialState(): GameState {
  return {
    playerPosition: START_SQUARE,
    aiPosition: START_SQUARE,
    currentTurn: 'player',
    status: 'playing',
  };
}

/** Roll a fair six-sided die. The only source of randomness in the engine. */
export function rollDice(): number {
  return Math.floor(Math.random() * 6) + 1;
}

/**
 * Advance the game by one turn for whoever's turn it currently is.
 *
 * Win rule (project decision, NOT classic): reaching *or passing* WIN_SQUARE
 * wins — there is no exact-landing requirement and no bounce-back. To switch to
 * classic bounce-back later, this is the only branch that needs changing (see
 * the `target >= WIN_SQUARE` case below).
 *
 * @throws if the game is already over or the dice value is not an integer 1-6.
 */
export function takeTurn(state: GameState, diceRoll: number): TurnResult {
  if (state.status !== 'playing') {
    throw new Error('takeTurn called on a finished game.');
  }
  if (!Number.isInteger(diceRoll) || diceRoll < 1 || diceRoll > 6) {
    throw new Error(`Invalid dice roll: ${diceRoll} (expected an integer 1-6).`);
  }

  const actor = state.currentTurn;
  const from = actor === 'player' ? state.playerPosition : state.aiPosition;
  const landedOn = from + diceRoll;

  let transport: Transport = 'none';
  let finalPosition: number;

  if (landedOn >= WIN_SQUARE) {
    // Overshoot rule: reaching or passing 100 wins outright. No snake or ladder
    // exists on or above WIN_SQUARE, so there is nothing further to apply.
    finalPosition = WIN_SQUARE;
  } else {
    // A snake or ladder may sit on the landing square (e.g. land on 80 -> 100,
    // or land on 98 -> 78). This resolves before any win check.
    const destination: number | undefined = SNAKES_AND_LADDERS[landedOn];
    if (destination !== undefined) {
      transport = destination > landedOn ? 'ladder' : 'snake';
      finalPosition = destination;
    } else {
      finalPosition = landedOn;
    }
  }

  const won = finalPosition >= WIN_SQUARE;
  const nextTurn: Turn = actor === 'player' ? 'ai' : 'player';

  const newState: GameState = {
    playerPosition: actor === 'player' ? finalPosition : state.playerPosition,
    aiPosition: actor === 'ai' ? finalPosition : state.aiPosition,
    // On a win the game stops; keep `currentTurn` on the winner rather than
    // handing the turn over.
    currentTurn: won ? actor : nextTurn,
    status: won ? (actor === 'player' ? 'player_won' : 'ai_won') : 'playing',
  };

  const event: TurnEvent = {
    actor,
    diceRoll,
    from,
    landedOn,
    transport,
    transportTo: transport === 'none' ? null : finalPosition,
    finalPosition,
    won,
  };

  return { newState, event };
}
