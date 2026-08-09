// Hindi (Devanagari) narration for game events. These build the text that is
// either spoken by TalkBack (via the aria-live region) or by our native TTS,
// depending on ANNOUNCE_MODE. Kept factual and concise — audio should be quick.
//
// Devanagari is used throughout (the app is Hindi); the prompt's transliterations
// like "Dice Roll Karein" were only for readability. "गोटी" = the player's token.

import type { GameStatus, TurnEvent } from '../game/types.ts';

/** The opponent's label written in Devanagari for the UI and spoken narration. */
export const AI_HINDI = 'चिंटू';

function transportClause(event: TurnEvent): string {
  if (event.transport === 'snake') return 'अरे, साँप ने काट लिया!';
  if (event.transport === 'ladder') return 'सीढ़ी मिल गई!';
  return '';
}

/** Narration for the human player's turn. */
export function narratePlayerTurn(event: TurnEvent): string {
  if (event.won) {
    return `आपने ${event.diceRoll} का अंक फेंका, और आपकी गोटी सौ पर पहुँच गई!`;
  }
  const parts = [`आपने ${event.diceRoll} का अंक फेंका।`];
  const clause = transportClause(event);
  if (clause) parts.push(clause);
  parts.push(`अब आपकी गोटी ${event.finalPosition} पर है।`);
  return parts.join(' ');
}

/** Narration for the AI's turn: factual move first, then Chintu's spoken line. */
export function narrateAiTurn(
  event: TurnEvent,
  phrase: string,
  handOverToPlayer: boolean,
  playerPositionForPrompt?: number,
): string {
  const parts: string[] = [];
  if (event.won) {
    parts.push(`${AI_HINDI} ने ${event.diceRoll} का अंक फेंका, और उसकी गोटी सौ पर पहुँच गई।`);
    parts.push(`चिंटू बोला, ${phrase}`);
    return parts.join(' ');
  }
  parts.push(`${AI_HINDI} ने ${event.diceRoll} का अंक फेंका।`);
  const clause = transportClause(event);
  if (clause) parts.push(clause);
  parts.push(`अब ${AI_HINDI} की गोटी ${event.finalPosition} पर है।`);
  parts.push(`चिंटू बोला, ${phrase}`);
  if (handOverToPlayer) {
    if (typeof playerPositionForPrompt === 'number' && playerPositionForPrompt > 0) {
      parts.push(`आप अभी ${playerPositionForPrompt} नंबर पर हैं। पासा फेंकें।`);
    } else {
      parts.push('अब आपकी बारी। पासा फेंकें।');
    }
  }
  return parts.join(' ');
}

/** The final verdict spoken on the result screen. */
export function verdictText(status: GameStatus): string {
  if (status === 'player_won') return 'बधाई हो! आप यह खेल जीत गए!';
  if (status === 'ai_won') return `इस बार ${AI_HINDI} जीत गया। कोई बात नहीं — फिर से खेलें!`;
  return '';
}
