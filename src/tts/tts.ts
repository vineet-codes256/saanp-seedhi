// Hindi text-to-speech wrapper over the NATIVE Android TextToSpeech engine, via
// the @capacitor-community/text-to-speech plugin.
//
// Why native and not the Web Speech API: an on-device test (2026-07-06) proved
// the Capacitor Android WebView does not expose `window.speechSynthesis` at all
// — a known, permanent WebView limitation. The native plugin bridges to the
// same Google TTS engine the OS uses, so it works where Web Speech cannot.
//
// The public API — speak(text, { rate, interrupt }) — is unchanged from the
// original Web Speech version, so nothing built on top of it needs to change.

import { QueueStrategy, TextToSpeech } from '@capacitor-community/text-to-speech';

const HINDI_LANG = 'hi-IN';
const MIN_RATE = 0.1;
const MAX_RATE = 10;

export interface SpeakOptions {
  /** Speech rate, clamped to 0.1–10. Default 1. */
  rate?: number;
  /**
   * Cancel any in-progress or queued speech before speaking (QueueStrategy.Flush).
   * Use for game events that must not queue up and lag behind play. When false,
   * the utterance is queued after current speech (QueueStrategy.Add).
   * Default false.
   */
  interrupt?: boolean;
}

/** Android TTS sometimes reports langs as `hi_IN`; normalise to `hi-in`. */
function normaliseLang(lang: string): string {
  return lang.toLowerCase().replace(/_/g, '-');
}

function clampRate(rate: number): number {
  if (!Number.isFinite(rate)) return 1;
  return Math.min(MAX_RATE, Math.max(MIN_RATE, rate));
}

/**
 * Speak `text` in Hindi. Resolves `true` when the utterance finished, or `false`
 * if speech could not be started (never throws — safe to fire-and-forget).
 */
export async function speak(text: string, options: SpeakOptions = {}): Promise<boolean> {
  if (text.trim().length === 0) return false;
  const { rate = 1, interrupt = false } = options;
  try {
    await TextToSpeech.speak({
      text,
      lang: HINDI_LANG,
      rate: clampRate(rate),
      queueStrategy: interrupt ? QueueStrategy.Flush : QueueStrategy.Add,
    });
    return true;
  } catch (err) {
    console.warn('[tts] speak failed:', err);
    return false;
  }
}

/** Stop any in-progress or queued speech. Never throws. */
export async function stop(): Promise<void> {
  try {
    await TextToSpeech.stop();
  } catch (err) {
    console.warn('[tts] stop failed:', err);
  }
}

/**
 * Android-only: ask the system to verify/prompt installation of TTS resource
 * files (useful when Hindi voice data is missing). No-op failures are swallowed.
 */
export async function openTtsInstall(): Promise<void> {
  try {
    await TextToSpeech.openInstall();
  } catch (err) {
    console.warn('[tts] openInstall failed:', err);
  }
}

/** Read-only snapshot of native TTS capability, for the standalone test screen. */
export interface TtsDiagnostics {
  /** The native TTS engine responded (plugin/engine available). */
  supported: boolean;
  /** hi-IN is reported as a supported language by the engine. */
  hindiSupported: boolean;
  totalLanguages: number;
  totalVoices: number;
  /** Labels of every Hindi-ish voice the engine reports. */
  hindiVoiceLabels: string[];
}

export async function getTtsDiagnostics(): Promise<TtsDiagnostics> {
  try {
    const [{ languages }, { voices }, { supported: hindiSupported }] = await Promise.all([
      TextToSpeech.getSupportedLanguages(),
      TextToSpeech.getSupportedVoices(),
      TextToSpeech.isLanguageSupported({ lang: HINDI_LANG }),
    ]);
    const hindiVoiceLabels = voices
      .filter((v) => normaliseLang(v.lang).startsWith('hi'))
      .map((v) => `${v.name} (${v.lang})`);
    return {
      supported: true,
      hindiSupported,
      totalLanguages: languages.length,
      totalVoices: voices.length,
      hindiVoiceLabels,
    };
  } catch (err) {
    console.warn('[tts] diagnostics unavailable:', err);
    return {
      supported: false,
      hindiSupported: false,
      totalLanguages: 0,
      totalVoices: 0,
      hindiVoiceLabels: [],
    };
  }
}
