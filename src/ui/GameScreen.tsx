import { useEffect, useRef, useState } from 'react';
import diceRollSound from '../dice_1sec.mp3';
import { createInitialState, rollDice, takeTurn } from '../game/engine.ts';
import type { GameState, GameStatus, TurnEvent } from '../game/types.ts';
import { getAiTurnDelayMs, getAiTurnEvent } from '../ai/opponent.ts';
import { hapticLadder, hapticRoll, hapticSnake, hapticWin } from '../haptics/haptics.ts';
import { AI_HINDI, narrateAiTurn, narratePlayerTurn } from './narrate.ts';
import { LIVE_ARIA_LIVE, useAnnouncer } from './speech.ts';
import { Board } from './Board.tsx';
import * as s from './styles.ts';

// How long to let the final move's narration + haptic play before moving to the
// result screen.
const END_DELAY_MS = 2200;
const TURN_HANDOFF_BUFFER_MS = 300;
const diceRollAudio = new Audio(diceRollSound);

function estimateNarrationMs(text: string): number {
  // Approximate time for Hindi TTS/screen-reader speech so the next turn does
  // not overwrite the previous live-region message too soon.
  return Math.min(4200, Math.max(1500, text.length * 52));
}

function playerTurnPrompt(position: number): string {
  if (position > 0) return `आप अभी ${position} नंबर पर हैं। पासा फेंकें।`;
  return 'आप अभी शुरुआत पर हैं। पासा फेंकें।';
}

function playDiceRollSound(): void {
  try {
    diceRollAudio.pause();
    diceRollAudio.currentTime = 0;
    void diceRollAudio.play();
  } catch {
    // Ignore autoplay restrictions or unsupported playback.
  }
}

/** One clear haptic per turn, chosen by the most salient outcome. */
function playHaptics(event: TurnEvent): void {
  if (event.won) void hapticWin();
  else if (event.transport === 'snake') void hapticSnake();
  else if (event.transport === 'ladder') void hapticLadder();
  else void hapticRoll();
}

/**
 * The game screen. A single "roll" button drives the player's turn; the AI then
 * takes its turn automatically after a short delay. All events are announced via
 * the aria-live region (and haptics), and the game ends by calling onGameEnd.
 */
export function GameScreen({ onGameEnd }: { onGameEnd: (status: GameStatus) => void }) {
  const [game, setGame] = useState<GameState>(createInitialState);
  const [busy, setBusy] = useState(false); // true during the AI's turn / wind-down
  const { message, announce } = useAnnouncer();

  const rollButtonRef = useRef<HTMLButtonElement>(null);
  const aiTimer = useRef<number | null>(null);
  const endTimer = useRef<number | null>(null);
  const turnLock = useRef(false);

  useEffect(() => {
    // Focus the primary action so TalkBack lands on it, ready to double-tap.
    rollButtonRef.current?.focus();
    announce(playerTurnPrompt(0));
    return () => {
      if (aiTimer.current !== null) clearTimeout(aiTimer.current);
      if (endTimer.current !== null) clearTimeout(endTimer.current);
    };
  }, [announce]);

  function finish(status: GameStatus) {
    // Let the final narration + haptic land, then hand off to the result screen.
    endTimer.current = window.setTimeout(() => onGameEnd(status), END_DELAY_MS);
  }

  function runAiTurn(stateForAi: GameState, minDelayMs = 0) {
    const delay = Math.max(getAiTurnDelayMs(), minDelayMs);
    aiTimer.current = window.setTimeout(() => {
      const { newState, event, phrase } = getAiTurnEvent(rollDice(), stateForAi);
      playDiceRollSound();
      playHaptics(event);
      const continues = newState.status === 'playing';
      announce(narrateAiTurn(event, phrase, continues, newState.playerPosition));
      setGame(newState);
      if (continues) {
        setBusy(false);
        turnLock.current = false;
      }
      else finish(newState.status);
    }, delay);
  }

  function handlePlayerRoll() {
    if (turnLock.current || busy || game.status !== 'playing' || game.currentTurn !== 'player') return;
    turnLock.current = true;
    setBusy(true);

    const { newState, event } = takeTurn(game, rollDice());
    playDiceRollSound();
    playHaptics(event);
    const playerNarration = narratePlayerTurn(event);
    announce(playerNarration);
    setGame(newState);

    if (newState.status === 'playing') {
      runAiTurn(newState, estimateNarrationMs(playerNarration) + TURN_HANDOFF_BUFFER_MS);
    }
    else finish(newState.status);
  }

  const yourTurn = game.status === 'playing' && game.currentTurn === 'player' && !busy;

  return (
    <main style={s.screen}>
      <h1 lang="hi" style={s.title}>
        मोक्षपटम
      </h1>

      {/* Event narration. Assertive so TalkBack speaks it (in 'talkback' mode). */}
      <p aria-live={LIVE_ARIA_LIVE} aria-atomic="true" lang="hi" style={s.liveRegion}>
        {message}
      </p>

      {/* Visual board for sighted players (aria-hidden; audio carries the game). */}
      <Board playerPosition={game.playerPosition} aiPosition={game.aiPosition} />

      {/* Board state for sighted players — navigable, but not auto-announced. */}
      <p lang="hi" style={s.scoreLine}>
        आप: {game.playerPosition} · {AI_HINDI}: {game.aiPosition}
      </p>
      <p lang="hi" style={s.turnLine}>{yourTurn ? '' : `${AI_HINDI} सोच रहा है…`}</p>

      <button
        ref={rollButtonRef}
        type="button"
        lang="hi"
        onClick={handlePlayerRoll}
        disabled={!yourTurn}
        style={{ ...s.primaryButton, ...(yourTurn ? {} : s.primaryButtonDisabled) }}
      >
        पासा फेंकें
      </button>
    </main>
  );
}
