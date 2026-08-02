import { useCallback, useState } from 'react';
import { speak } from '../tts/tts.ts';

// -------------------------------------------------------------------------
// THE key accessibility decision for this app. Flip this ONE constant to
// switch how game events are voiced. See the README-style note below.
// -------------------------------------------------------------------------
//
//  'talkback' (default):
//     The status region is aria-live="assertive", so the user's screen reader
//     (TalkBack) speaks each event in THEIR OWN configured Hindi voice/speed.
//     Our native TTS is NOT fired — otherwise a TalkBack user would hear every
//     event twice. Standard, settings-respecting screen-reader experience.
//     Risk: relies on aria-live being announced inside the Capacitor WebView,
//     which is unverified. If the live region is silent under TalkBack, switch
//     to 'app-tts'.
//
//  'app-tts':
//     The app self-voices every event through our native TTS plugin (already
//     proven on-device), queued so multi-part turns play in order. The status
//     region becomes aria-live="off" so TalkBack does NOT also read it (no
//     double speech); TalkBack is then used only to navigate/activate buttons.
//     Guaranteed audio, and works even when TalkBack is off — but ignores the
//     user's own TTS voice/speed settings.
//
export type AnnounceMode = 'talkback' | 'app-tts';
export const ANNOUNCE_MODE: AnnounceMode = 'talkback';

/** aria-live value for a screen's status region, derived from the mode. */
export const LIVE_ARIA_LIVE: 'assertive' | 'off' =
  ANNOUNCE_MODE === 'talkback' ? 'assertive' : 'off';

/**
 * State + `announce()` for a screen's status region. `message` is rendered into
 * an `aria-live` element (visible, for sighted players too). In 'app-tts' mode,
 * `announce()` additionally speaks the text via native TTS.
 */
export function useAnnouncer(): { message: string; announce: (text: string) => void } {
  const [message, setMessage] = useState('');
  const announce = useCallback((text: string) => {
    setMessage(text);
    if (ANNOUNCE_MODE === 'app-tts') {
      // Queue (don't interrupt) so each turn's narration plays fully, in order.
      void speak(text, { interrupt: false });
    }
  }, []);
  return { message, announce };
}
