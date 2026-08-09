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

test('narrateAiTurn restores the Chintu cue and keeps the turn handoff', () => {
  const result = narrateAiTurn(event, 'unused phrase', true);
  assert.ok(result.includes('चिंटू बोला'));
  assert.ok(result.includes('unused phrase'));
  assert.ok(result.includes('अब आपकी बारी'));
});
