import { test } from 'node:test';
import assert from 'node:assert/strict';

import type { TurnEvent } from '../game/types.ts';
import { narrateAiTurn } from './narrate.ts';

const event: TurnEvent = {
  actor: 'ai',
  diceRoll: 2,
  from: 10,
  landedOn: 12,
  transport: 'none',
  transportTo: null,
  finalPosition: 12,
  won: false,
};

test('narrateAiTurn removes the old Chintu persona and keeps the turn handoff', () => {
  const result = narrateAiTurn(event, 'unused phrase', true);
  assert.equal(result.includes('चिंटू'), false);
  assert.equal(result.includes('unused phrase'), false);
  assert.ok(result.includes('अब आपकी बारी'));
});
