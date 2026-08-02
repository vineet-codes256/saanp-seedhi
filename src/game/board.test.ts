import { test } from 'node:test';
import assert from 'node:assert/strict';

import { SNAKES_AND_LADDERS } from './board.ts';
import { checkBoardRules } from './board.rules.ts';

test('board obeys all snakes-and-ladders placement rules', () => {
  assert.deepEqual(checkBoardRules(SNAKES_AND_LADDERS), []);
});

test('board is lightly snake-leaning', () => {
  const entries = Object.entries(SNAKES_AND_LADDERS).map(([k, v]) => [Number(k), v] as const);
  const ladders = entries.filter(([from, to]) => to > from).length;
  const snakes = entries.filter(([from, to]) => to < from).length;
  assert.ok(snakes > ladders, 'snakes should outnumber ladders');
  assert.ok(snakes - ladders <= 4, 'but only lightly — not a snake minefield');
});
