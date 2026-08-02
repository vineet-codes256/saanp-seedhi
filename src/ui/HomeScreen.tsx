import { useEffect, useRef } from 'react';
import * as s from './styles.ts';

/** Landing screen: a single, unmistakable "start a new game" action. */
export function HomeScreen({ onStart }: { onStart: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the heading on mount so TalkBack orients the user on the app.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <main style={s.screen}>
      <h1 ref={headingRef} tabIndex={-1} lang="hi" style={s.title}>
        मोक्षपटम
      </h1>
      <p lang="hi" style={s.subtle}>
        साँप-सीढ़ी — आवाज़ से खेला जाने वाला खेल
      </p>

      <button type="button" lang="hi" onClick={onStart} style={s.primaryButton}>
        नया खेल शुरू करें
      </button>
    </main>
  );
}
