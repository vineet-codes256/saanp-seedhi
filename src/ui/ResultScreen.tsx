import { useEffect, useRef } from 'react';
import type { GameStatus } from '../game/types.ts';
import { hapticWin } from '../haptics/haptics.ts';
import { verdictText } from './narrate.ts';
import { LIVE_ARIA_LIVE, useAnnouncer } from './speech.ts';
import * as s from './styles.ts';

/** Result screen: announces win/loss and offers a replay. */
export function ResultScreen({
  status,
  onPlayAgain,
}: {
  status: GameStatus;
  onPlayAgain: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { message, announce } = useAnnouncer();
  const won = status === 'player_won';

  useEffect(() => {
    headingRef.current?.focus();
    announce(verdictText(status));
    if (won) void hapticWin();
  }, [status, won, announce]);

  return (
    <main style={s.screen}>
      <h1 ref={headingRef} tabIndex={-1} lang="hi" style={s.title}>
        {won ? 'आप जीते!' : 'चिंटू जीता'}
      </h1>

      <div aria-hidden="true" style={s.resultEmoji}>
        {won ? '🏆' : '🐍'}
      </div>

      {/* The spoken verdict (assertive in 'talkback' mode). */}
      <p aria-live={LIVE_ARIA_LIVE} aria-atomic="true" lang="hi" style={s.liveRegion}>
        {message}
      </p>

      <button type="button" lang="hi" onClick={onPlayAgain} style={s.primaryButton}>
        फिर से खेलें
      </button>
    </main>
  );
}
