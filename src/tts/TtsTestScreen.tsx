import { useEffect, useState } from 'react';
import { getTtsDiagnostics, speak, type TtsDiagnostics } from './tts.ts';

// A single Hindi test sentence that exercises common game vocabulary — numbers
// (चार = four), "अंक" (number/score), "सीढ़ी" (ladder) — so voice quality can be
// judged on the kinds of phrases the game will actually speak.
const TEST_SENTENCE =
  'नमस्ते! मोक्षपटम में आपका स्वागत है। आपने चार का अंक फेंका और सीढ़ी पर चढ़ गए।';

type SpeechStatus = 'idle' | 'speaking' | 'done' | 'error';

const STATUS_LABELS: Record<SpeechStatus, string> = {
  idle: 'तैयार',
  speaking: 'बोल रहा है…',
  done: 'पूरा हुआ',
  error: 'त्रुटि — आवाज़ नहीं चली',
};

export function TtsTestScreen() {
  const [diag, setDiag] = useState<TtsDiagnostics | null>(null);
  const [status, setStatus] = useState<SpeechStatus>('idle');

  useEffect(() => {
    let cancelled = false;
    getTtsDiagnostics().then((d) => {
      if (!cancelled) setDiag(d);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSpeak() {
    setStatus('speaking');
    const ok = await speak(TEST_SENTENCE, { interrupt: true });
    setStatus(ok ? 'done' : 'error');
    // The native engine often finishes initialising on first speak — re-read
    // diagnostics so voice/language counts reflect the warmed-up engine.
    getTtsDiagnostics().then(setDiag);
  }

  return (
    <main style={styles.screen}>
      <h1 lang="hi" style={styles.title}>
        मोक्षपटम
      </h1>
      <p lang="en" style={styles.subtitle}>
        TTS test — Hindi voice (native)
      </p>

      <p lang="hi" style={styles.sentence}>
        {TEST_SENTENCE}
      </p>

      <button
        type="button"
        lang="hi"
        onClick={handleSpeak}
        aria-label="परीक्षण वाक्य बोलकर सुनाएँ"
        style={styles.button}
      >
        ▶︎ बोलकर सुनाएँ
      </button>
      <p lang="en" style={styles.caption}>
        (Speaks the Hindi sentence above)
      </p>

      <p lang="hi" aria-live="polite" style={styles.status}>
        {STATUS_LABELS[status]}
      </p>

      <section lang="en" aria-label="Voice diagnostics" style={styles.diag}>
        {diag === null ? (
          <div>Checking native TTS…</div>
        ) : (
          <>
            <div>Native TTS available: {diag.supported ? 'yes' : 'NO'}</div>
            <div>Hindi (hi-IN) supported: {diag.hindiSupported ? 'yes' : 'NO'}</div>
            <div>
              Languages: {diag.totalLanguages} · Voices: {diag.totalVoices}
            </div>
            <div>
              Hindi voices:{' '}
              {diag.hindiVoiceLabels.length === 0 ? '— none found —' : ''}
            </div>
            {diag.hindiVoiceLabels.length > 0 && (
              <ul style={styles.ul}>
                {diag.hindiVoiceLabels.map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>
    </main>
  );
}

// Inline styles keep this throwaway test harness self-contained. Colours come
// from the CSS custom properties in index.css, so light/dark mode Just Works.
const styles: Record<string, React.CSSProperties> = {
  screen: {
    boxSizing: 'border-box',
    width: '100%',
    maxWidth: 440,
    margin: '0 auto',
    padding: '24px 20px 48px',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    textAlign: 'center',
  },
  title: { margin: '8px 0 0' },
  subtitle: { color: 'var(--text)', margin: 0 },
  sentence: {
    color: 'var(--text-h)',
    background: 'var(--code-bg)',
    borderRadius: 8,
    padding: '14px 16px',
    lineHeight: 1.5,
    margin: '8px 0',
  },
  button: {
    appearance: 'none',
    border: '1px solid var(--accent-border)',
    background: 'var(--accent)',
    color: '#fff',
    fontSize: 22,
    fontWeight: 600,
    lineHeight: 1.2,
    minHeight: 64,
    borderRadius: 12,
    padding: '16px 24px',
    cursor: 'pointer',
  },
  caption: { color: 'var(--text)', fontSize: 14, margin: 0 },
  status: {
    color: 'var(--text-h)',
    fontSize: 18,
    minHeight: '1.4em',
    margin: '4px 0',
  },
  diag: {
    textAlign: 'left',
    fontFamily: 'var(--mono)',
    fontSize: 13,
    color: 'var(--text)',
    background: 'var(--accent-bg)',
    border: '1px solid var(--accent-border)',
    borderRadius: 8,
    padding: '12px 14px',
    marginTop: 12,
    lineHeight: 1.7,
    overflowWrap: 'anywhere',
  },
  ul: { margin: '4px 0 0', paddingLeft: 18 },
};
