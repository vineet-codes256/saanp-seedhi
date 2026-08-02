// Minimal, theme-aware styles shared by the three screens. This app is meant to
// be heard, not looked at, so styling is deliberately plain — but readable, with
// large touch targets, using the CSS custom properties from index.css so light
// and dark mode both work.

import type { CSSProperties } from 'react';

export const screen: CSSProperties = {
  boxSizing: 'border-box',
  width: '100%',
  maxWidth: 440,
  minHeight: '100svh',
  margin: '0 auto',
  padding: '24px 20px 40px',
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
  textAlign: 'center',
};

export const title: CSSProperties = { margin: '8px 0 0' };

export const subtle: CSSProperties = {
  color: 'var(--text)',
  fontSize: 16,
  margin: 0,
};

/** The assertive status/narration region. */
export const liveRegion: CSSProperties = {
  minHeight: '3.5em',
  fontSize: 18,
  lineHeight: 1.5,
  color: 'var(--text-h)',
  background: 'var(--code-bg)',
  borderRadius: 10,
  padding: '14px 16px',
  margin: 0,
};

/** Non-live board state, for sighted players. */
export const scoreLine: CSSProperties = {
  fontSize: 22,
  fontWeight: 600,
  color: 'var(--text-h)',
  margin: 0,
};

export const turnLine: CSSProperties = {
  fontSize: 16,
  color: 'var(--text)',
  margin: 0,
};

export const resultEmoji: CSSProperties = {
  fontSize: 72,
  lineHeight: 1,
  margin: '8px 0',
};

/** The primary action button. `marginTop: auto` pushes it to the bottom (thumb reach). */
export const primaryButton: CSSProperties = {
  appearance: 'none',
  border: '1px solid var(--accent-border)',
  background: 'var(--accent)',
  color: '#fff',
  fontSize: 24,
  fontWeight: 600,
  lineHeight: 1.25,
  minHeight: 76,
  borderRadius: 14,
  padding: '18px 24px',
  marginTop: 'auto',
  cursor: 'pointer',
};

export const primaryButtonDisabled: CSSProperties = {
  opacity: 0.45,
  cursor: 'default',
};
