// Haptics wrapper for Mokshapatam game events, over @capacitor/haptics.
//
// Each game event has a deliberately distinct feel so a blind player can tell
// them apart by touch alone, without relying on the spoken audio:
//   - roll   → one light tap        (a single, brief blip)
//   - ladder → quick double tap     (two taps = "up")
//   - snake  → heavy hit + buzz     (strong and longer = "down", bad)
//   - win    → ascending triple     (a celebratory flourish)
//
// Every function is wrapped in its own try/catch and fails SILENTLY (no logging):
// haptics are unsupported on most emulators and simply absent on some devices,
// and these fire on every turn — logging per call would flood the console.
// Haptics are an enhancement layered on top of the (authoritative) TTS, so a
// failure here must never interrupt play.

import { Haptics, ImpactStyle } from '@capacitor/haptics';

/** Gap between pulses in a multi-tap pattern. */
const PULSE_GAP_MS = 110;
/** Length of the trailing buzz on a snake (the "slide down"). */
const SNAKE_BUZZ_MS = 300;

const delay = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** Run a haptic pattern, swallowing any error so the game never crashes. */
async function safe(pattern: () => Promise<void>): Promise<void> {
  try {
    await pattern();
  } catch {
    // Intentionally silent — see file header.
  }
}

/** Dice roll: a single light tap. */
export function hapticRoll(): Promise<void> {
  return safe(() => Haptics.impact({ style: ImpactStyle.Light }));
}

/** Landed on a ladder (good — climb up): a quick double tap. */
export function hapticLadder(): Promise<void> {
  return safe(async () => {
    await Haptics.impact({ style: ImpactStyle.Medium });
    await delay(PULSE_GAP_MS);
    await Haptics.impact({ style: ImpactStyle.Medium });
  });
}

/** Landed on a snake (bad — slide down): a strong heavy hit followed by a buzz. */
export function hapticSnake(): Promise<void> {
  return safe(async () => {
    await Haptics.impact({ style: ImpactStyle.Heavy });
    await delay(PULSE_GAP_MS);
    await Haptics.vibrate({ duration: SNAKE_BUZZ_MS });
  });
}

/** Won the game: a celebratory ascending triple pulse. */
export function hapticWin(): Promise<void> {
  return safe(async () => {
    await Haptics.impact({ style: ImpactStyle.Light });
    await delay(PULSE_GAP_MS);
    await Haptics.impact({ style: ImpactStyle.Medium });
    await delay(PULSE_GAP_MS);
    await Haptics.impact({ style: ImpactStyle.Heavy });
  });
}
