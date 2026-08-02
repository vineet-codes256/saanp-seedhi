// Board configuration for Mokshapatam (Saanp-Seedhi / Snakes & Ladders).
//
// Pure data + constants only. No game logic, no UI, no audio.

/** Total number of playable squares. Square 100 is the goal. */
export const BOARD_SIZE = 100;

/** Landing on (or passing) this square wins the game. */
export const WIN_SQUARE = 100;

/**
 * Both tokens begin here, *off* the board. A token enters the board on its
 * first roll (start at 0, roll a 3 -> square 3), matching classic play.
 */
export const START_SQUARE = 0;

/**
 * A Mokshapatam-flavoured layout as a flat `{ from: to }` map.
 *
 *   - `to > from`  => a ladder (virtue — climb up).
 *   - `to < from`  => a snake  (vice  — slide down).
 *
 * 7 ladders + 10 snakes: lightly snake-leaning, with three snakes near the top
 * (88, 92, 96) echoing the traditional "fall from grace near salvation" — but
 * only moderate drops (~20) so it stays fun for a casual player, and no ladder
 * shortcut to 100, keeping the summit a genuine dice climb.
 *
 * Follows the standard placement rules (verified by src/game/board.rules.ts):
 * ladders go up, snakes go down; no snake head on square 1; no ladder top or
 * snake head on square 100; and every endpoint square is unique — so there are
 * no loops, chains, or a ladder top meeting a snake head. (The engine's overshoot
 * handling also relies on no source square sitting on or above WIN_SQUARE.)
 */
export const SNAKES_AND_LADDERS: Readonly<Record<number, number>> = {
  // Ladders (climb up)
  6: 27,
  11: 28,
  22: 44,
  38: 59,
  49: 68,
  60: 80,
  71: 90,

  // Snakes (slide down)
  17: 4,
  24: 7,
  34: 12,
  43: 20,
  54: 31,
  66: 45,
  79: 55,
  88: 69,
  92: 73,
  96: 76,
};
