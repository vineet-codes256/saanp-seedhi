// Structural validation for a snakes-and-ladders board. Encodes the standard
// placement rules so the board config can never silently drift into an
// unplayable state. Used by the board test; not part of the shipped app.

import { WIN_SQUARE } from './board.ts';

/**
 * Return a list of rule violations for `board` ({ from: to }). Empty = valid.
 *
 * Rules enforced:
 *  1. Every feature moves the player (from !== to). Direction is definitional:
 *     to > from is a ladder (up), to < from is a snake (down).
 *  2. No snake head on square 1; no ladder top or snake head on WIN_SQUARE.
 *  3. Every endpoint square (each from and each to) is unique — so there are no
 *     loops, no chains, and no ladder top sharing a square with a snake head.
 *  +  Engine invariant: no source square sits on or above WIN_SQUARE.
 */
export function checkBoardRules(board: Readonly<Record<number, number>>): string[] {
  const entries = Object.entries(board).map(([k, v]) => [Number(k), v] as const);
  const violations: string[] = [];

  for (const [from, to] of entries) {
    const isSnake = to < from;

    // Rule 1
    if (from === to) violations.push(`Rule 1: ${from}->${to} does not move the player.`);

    // Rule 2
    if (isSnake && from === 1) violations.push(`Rule 2: snake head on square 1 (${from}->${to}).`);
    if (to === WIN_SQUARE) {
      violations.push(`Rule 2: ${isSnake ? 'snake' : 'ladder'} ends on WIN_SQUARE (${from}->${to}).`);
    }
    if (isSnake && from === WIN_SQUARE) violations.push(`Rule 2: snake head on WIN_SQUARE (${from}).`);

    // Engine invariant
    if (from >= WIN_SQUARE) violations.push(`Invariant: source square ${from} is >= WIN_SQUARE.`);
  }

  // Rule 3: every endpoint appears at most once.
  const seen = new Set<number>();
  for (const [from, to] of entries) {
    for (const sq of [from, to]) {
      if (seen.has(sq)) violations.push(`Rule 3: square ${sq} is used by more than one endpoint.`);
      seen.add(sq);
    }
  }

  return violations;
}
