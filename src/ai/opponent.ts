// The AI opponent for Mokshapatam — "Chintu", a warm, playful friendly rival.
//
// Chintu speaks in the first person in Hindi (Devanagari). The lines are flavour
// on top of the factual move announcement the game speaks from the engine's
// TurnEvent — they give the opponent a personality rather than a robotic voice.
//
// This module owns two policies: which phrase Chintu says for a given move, and
// how long the game should pause before Chintu acts (so turns don't feel
// instant). It does NOT schedule anything or touch the UI — the game loop wires
// the delay and applies the returned state.

import { takeTurn } from '../game/engine.ts';
import type { GameState, TurnEvent } from '../game/types.ts';

/** The opponent's name, for attribution in the UI/audio ("Chintu ..."). */
export const AI_NAME = 'Chintu';

/** Lead (AI position minus player position) at which Chintu comments on it. */
const LEAD_THRESHOLD = 20;

/** Randomized "thinking" pause before the AI acts, so it doesn't feel instant. */
const AI_TURN_MIN_DELAY_MS = 800;
const AI_TURN_MAX_DELAY_MS = 1800;

export type PhraseCategory =
  | 'diceRoll'
  | 'snake'
  | 'ladder'
  | 'bigLead'
  | 'fallingBehind'
  | 'winning'
  | 'losing';

/**
 * Chintu's phrase banks. First person, warm and lightly playful — teasing but
 * never mean, gracious in victory, encouraging when behind. 8 lines each so a
 * game rarely hears the same one twice.
 */
export const PHRASE_BANKS: Record<PhraseCategory, readonly string[]> = {
  // Plain roll, nothing dramatic happened — generic playful flavour.
  diceRoll: [
    'देखते हैं आज किस्मत क्या कहती है!',
    'चलो, मेरी बारी! पासा फेंकता हूँ।',
    'अब मज़ा आएगा — ये रहा मेरा पासा!',
    'उँगलियाँ पार कर लो, मैं पासा फेंक रहा हूँ!',
    'थोड़ी किस्मत, थोड़ा हुनर — देखते हैं!',
    'अच्छा नंबर आ जाए तो बात बन जाए!',
    'आज तो मेरा दिन लग रहा है, देखते हैं!',
    'लो भई, चलता हूँ अपनी चाल!',
  ],
  // Chintu landed on a snake — self-deprecating, takes it in good humour.
  snake: [
    'अरे नहीं! साँप ने पकड़ लिया मुझे!',
    'ओह हो, फिसल गया… ये साँप तो मेरा दुश्मन है!',
    'गया काम से! साँप नीचे ले आया।',
    'उफ़! सीधा साँप के मुँह में। कोई बात नहीं।',
    'हाय रे किस्मत, फिर से नीचे!',
    'साँप महाराज ने आज मुझे ही चुन लिया!',
    'फिसलन हो गई दोस्त, अब नीचे से शुरू!',
    'अरे बाप रे, ये तो बड़ा वाला साँप था!',
  ],
  // Chintu climbed a ladder — delighted, a little boastful.
  ladder: [
    'वाह! सीढ़ी मिल गई, ऊपर चला!',
    'यही तो चाहिए था — सीधे ऊपर!',
    'सीढ़ी पर चढ़ो और मौज करो!',
    'क्या बात है! एक ही झटके में ऊपर!',
    'किस्मत मेहरबान, सीढ़ी आसमान!',
    'उछल के ऊपर! अब तो मज़ा आ गया।',
    'सीढ़ी ने मेरा दिन बना दिया!',
    'देखा? ऊपर जाना कोई मुझसे सीखे!',
  ],
  // Chintu is comfortably ahead — playful, but keeps the player in the game.
  bigLead: [
    'लगता है मैं आगे निकल गया, पर तुम पीछे मत रहना!',
    'थोड़ा आगे हूँ, पर खेल अभी बाकी है दोस्त!',
    'अरे वाह, मैं तो काफ़ी आगे पहुँच गया!',
    'आगे तो हूँ, पर तुम्हें कम नहीं समझ रहा!',
    'मंज़िल पास लग रही है… पर सम्भल के, तुम भी आ रहे हो!',
    'बढ़त मेरी है, पर मुक़ाबला मज़ेदार है!',
    'थोड़ा इतरा लूँ? बस ज़रा सा — मैं आगे हूँ!',
    'आगे हूँ ज़रूर, पर पासा कब पलट जाए, कौन जाने!',
  ],
  // Chintu is trailing — good-natured, cheers the player on, stays hopeful.
  fallingBehind: [
    'अरे तुम तो तेज़ निकले! मैं भी आ रहा हूँ, रुको ज़रा!',
    'पीछे रह गया, पर हार नहीं मानूँगा!',
    'तुम आगे हो? कोई बात नहीं, खेल लंबा है!',
    'थोड़ा पिछड़ गया… अब ज़ोर लगाना पड़ेगा!',
    'वाह, तुम्हारी चाल तो कमाल की है! मैं भी कोशिश में हूँ।',
    'अभी पीछे हूँ, पर एक सीढ़ी सब बदल देगी!',
    'तुमने बढ़त बना ली, अब मेरी बारी है वापसी की!',
    'कोई नहीं, अच्छे खिलाड़ी पीछे से भी जीतते हैं!',
  ],
  // Chintu reached 100 — happy, but gracious about the player's game.
  winning: [
    'मैं जीत गया! पर तुमने बढ़िया खेला, सच में!',
    'हो गया सौ! क्या मुक़ाबला था, मज़ा आ गया!',
    'जीत मेरी! अगली बार तुम्हारी बारी पक्की।',
    'यश! मंज़िल मिल गई। शाबाश तुम्हें भी!',
    'आज किस्मत मेरे साथ थी — शुक्रिया इस खेल का!',
    'मैं पहुँच गया सौ पर! फिर खेलेंगे, है ना?',
    'जीत गया मैं! पर ये जीत तुम्हारे बिना अधूरी होती।',
    'वाह! आज तो मैं बाज़ी मार गया!',
  ],
  // The player reached 100 first — Chintu is a gracious, warm loser.
  losing: [
    'तुम जीत गए! शाबाश, तुमने कमाल कर दिया!',
    'अरे वाह, तुमने तो मुझे हरा दिया! बहुत बढ़िया!',
    'हार गया मैं, पर तुम्हारी जीत देख कर खुशी हुई!',
    'तुम्हारी जीत पक्की थी — मुबारक हो, दोस्त!',
    'इस बार तुम जीते, अगली बार देखता हूँ!',
    'क्या खेल खेला तुमने! जीत के हक़दार तुम ही थे।',
    'मैं हारा ज़रूर, पर मज़ा बहुत आया — फिर खेलें?',
    'बधाई हो! तुमने अच्छी टक्कर दी और जीत भी लिया!',
  ],
};

// Remembers the last index picked per category so we never repeat a line twice
// in a row from the same bank. Module-level state, reset via resetAiPhraseMemory.
const lastIndex: Partial<Record<PhraseCategory, number>> = {};

/** Clear the "last phrase" memory — call at the start of a new game. */
export function resetAiPhraseMemory(): void {
  for (const key of Object.keys(lastIndex) as PhraseCategory[]) {
    delete lastIndex[key];
  }
}

/**
 * Pick a phrase from a category, never returning the same index as the previous
 * pick from that category. Distribution is uniform over the remaining lines.
 */
export function pickAiPhrase(category: PhraseCategory): string {
  const bank = PHRASE_BANKS[category];
  if (bank.length <= 1) return bank[0];

  const last = lastIndex[category];
  // Choose uniformly among every index except `last`.
  const span = last === undefined ? bank.length : bank.length - 1;
  let idx = Math.floor(Math.random() * span);
  if (last !== undefined && idx >= last) idx += 1;

  lastIndex[category] = idx;
  return bank[idx];
}

/** Chintu's reaction when the player wins the game. */
export function getAiLosingRemark(): string {
  return pickAiPhrase('losing');
}

/** Random "thinking" delay (ms) the game should wait before the AI acts. */
export function getAiTurnDelayMs(): number {
  const span = AI_TURN_MAX_DELAY_MS - AI_TURN_MIN_DELAY_MS + 1;
  return AI_TURN_MIN_DELAY_MS + Math.floor(Math.random() * span);
}

/** Which phrase category fits what just happened on the AI's turn. */
function categoryForTurn(event: TurnEvent, stateAfter: GameState): PhraseCategory {
  if (event.won) return 'winning';
  if (event.transport === 'snake') return 'snake';
  if (event.transport === 'ladder') return 'ladder';

  const lead = stateAfter.aiPosition - stateAfter.playerPosition;
  if (lead >= LEAD_THRESHOLD) return 'bigLead';
  if (lead <= -LEAD_THRESHOLD) return 'fallingBehind';
  return 'diceRoll';
}

/** The AI's move plus the personality line to speak for it. */
export interface AiTurnResult {
  /** Next game state after the AI's move (from the engine). */
  newState: GameState;
  /** Factual description of what happened (from the engine). */
  event: TurnEvent;
  /** Chintu's Hindi line to speak for this move. */
  phrase: string;
  /** The bank the phrase came from — handy for logging/testing. */
  category: PhraseCategory;
}

/**
 * Resolve the AI's turn: apply the dice roll via the engine and choose Chintu's
 * line for the outcome. `state.currentTurn` must be `'ai'`.
 *
 * The caller supplies the dice roll (e.g. from the engine's `rollDice()`), and
 * should wait `getAiTurnDelayMs()` before showing/speaking the result.
 *
 * @throws if it is not currently the AI's turn (or the game is over — via the engine).
 */
export function getAiTurnEvent(diceRoll: number, state: GameState): AiTurnResult {
  if (state.currentTurn !== 'ai') {
    throw new Error("getAiTurnEvent called when it is not the AI's turn.");
  }
  const { newState, event } = takeTurn(state, diceRoll);
  const category = categoryForTurn(event, newState);
  const phrase = pickAiPhrase(category);
  return { newState, event, phrase, category };
}
