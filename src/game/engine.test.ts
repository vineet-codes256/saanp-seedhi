// Unit tests for the Mokshapatam engine. Run with `npm test` (uses Node's
// built-in test runner + native TypeScript type stripping — no extra deps).
//
// Board squares referenced here come from the current board in board.ts:
//   ladders: 6->27, 11->28, 22->44, 38->59, 49->68, 60->80, 71->90
//   snakes:  17->4, 24->7, 34->12, 43->20, 54->31, 66->45, 79->55, 88->69,
//            92->73, 96->76

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createInitialState, rollDice, takeTurn } from './engine.ts';
import type { GameState } from './types.ts';

/** Build a `playing` state with overrides, for concise per-test setup. */
function state(overrides: Partial<GameState> = {}): GameState {
  return { ...createInitialState(), ...overrides };
}

test('createInitialState: both tokens off-board, human first, playing', () => {
  assert.deepEqual(createInitialState(), {
    playerPosition: 0,
    aiPosition: 0,
    currentTurn: 'player',
    status: 'playing',
  });
});

test('rollDice: always an integer within 1-6', () => {
  for (let i = 0; i < 1000; i++) {
    const roll = rollDice();
    assert.ok(Number.isInteger(roll), `not an integer: ${roll}`);
    assert.ok(roll >= 1 && roll <= 6, `out of range: ${roll}`);
  }
});

test('plain move: no snake or ladder on the landing square', () => {
  const { newState, event } = takeTurn(state({ playerPosition: 50 }), 3);
  assert.equal(newState.playerPosition, 53);
  assert.equal(event.transport, 'none');
  assert.equal(event.transportTo, null);
  assert.equal(event.finalPosition, 53);
  assert.equal(event.won, false);
  assert.equal(newState.currentTurn, 'ai'); // turn handed over
});

test('ladder: landing on 6 climbs to 27', () => {
  const { newState, event } = takeTurn(state({ playerPosition: 0 }), 6);
  assert.equal(event.landedOn, 6);
  assert.equal(event.transport, 'ladder');
  assert.equal(event.transportTo, 27);
  assert.equal(newState.playerPosition, 27);
  assert.equal(event.won, false);
});

test('snake: landing on 17 slides down to 4', () => {
  const { newState, event } = takeTurn(state({ playerPosition: 15 }), 2);
  assert.equal(event.landedOn, 17);
  assert.equal(event.transport, 'snake');
  assert.equal(event.transportTo, 4);
  assert.equal(newState.playerPosition, 4);
  assert.equal(event.won, false);
});

test('snake near the top still bites when you do not overshoot', () => {
  // 90 + 2 = 92, which is a snake to 73 — must NOT be treated as a win.
  const { newState, event } = takeTurn(state({ playerPosition: 90 }), 2);
  assert.equal(event.landedOn, 92);
  assert.equal(event.transport, 'snake');
  assert.equal(newState.playerPosition, 73);
  assert.equal(newState.status, 'playing');
  assert.equal(event.won, false);
});

test('win by exact landing on 100', () => {
  const { newState, event } = takeTurn(state({ playerPosition: 97 }), 3);
  assert.equal(event.landedOn, 100);
  assert.equal(event.finalPosition, 100);
  assert.equal(event.won, true);
  assert.equal(newState.status, 'player_won');
});

test('win by overshoot: passing 100 wins (project rule)', () => {
  const { newState, event } = takeTurn(state({ playerPosition: 97 }), 5);
  assert.equal(event.landedOn, 102); // raw dice total exposed for the audio layer
  assert.equal(event.finalPosition, 100);
  assert.equal(event.transport, 'none');
  assert.equal(event.won, true);
  assert.equal(newState.status, 'player_won');
});

test('overshoot short-circuits a snake at the start square', () => {
  // 96 is a snake head, but 96 + 6 = 102 overshoots first -> win, no bite.
  const { newState, event } = takeTurn(state({ playerPosition: 96 }), 6);
  assert.equal(event.won, true);
  assert.equal(newState.status, 'player_won');
  assert.equal(newState.playerPosition, 100);
});

test('AI turn updates aiPosition only and hands back to player', () => {
  const { newState, event } = takeTurn(
    state({ currentTurn: 'ai', playerPosition: 25, aiPosition: 0 }),
    3,
  );
  assert.equal(event.actor, 'ai');
  assert.equal(newState.aiPosition, 3);
  assert.equal(newState.playerPosition, 25); // untouched
  assert.equal(newState.currentTurn, 'player');
});

test('AI can win, setting status ai_won', () => {
  const { newState } = takeTurn(state({ currentTurn: 'ai', aiPosition: 97 }), 5);
  assert.equal(newState.status, 'ai_won');
  assert.equal(newState.aiPosition, 100);
});

test('takeTurn does not mutate the input state', () => {
  const input = state({ playerPosition: 10 });
  const snapshot = structuredClone(input);
  takeTurn(input, 6);
  assert.deepEqual(input, snapshot);
});

test('takeTurn rejects a finished game', () => {
  assert.throws(() => takeTurn(state({ status: 'player_won' }), 3), /finished game/);
});

test('takeTurn rejects invalid dice values', () => {
  for (const bad of [0, 7, -1, 2.5, Number.NaN]) {
    assert.throws(() => takeTurn(state(), bad), /Invalid dice roll/);
  }
});
