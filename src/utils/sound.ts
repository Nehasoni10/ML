let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.055,
  delay = 0
): void {
  const ctx = getContext();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playSound(
  kind: 'click' | 'correct' | 'wrong' | 'complete' | 'badge',
  enabled: boolean
): void {
  if (!enabled) return;
  try {
    switch (kind) {
      case 'click':
        playTone(520, 0.06, 'sine', 0.03);
        break;
      case 'correct':
        playTone(523.25, 0.14, 'triangle', 0.05, 0);
        playTone(659.25, 0.18, 'triangle', 0.05, 0.06);
        break;
      case 'wrong':
        playTone(260, 0.14, 'sine', 0.04, 0);
        playTone(210, 0.18, 'sine', 0.035, 0.07);
        break;
      case 'complete':
        playTone(523.25, 0.16, 'triangle', 0.055, 0);
        playTone(659.25, 0.16, 'triangle', 0.055, 0.08);
        playTone(783.99, 0.28, 'triangle', 0.06, 0.16);
        break;
      case 'badge':
        playTone(440, 0.14, 'triangle', 0.05, 0);
        playTone(554.37, 0.14, 'triangle', 0.05, 0.07);
        playTone(659.25, 0.14, 'triangle', 0.05, 0.14);
        playTone(880, 0.34, 'triangle', 0.06, 0.21);
        break;
    }
  } catch {
    // Ignore Web Audio errors in restricted environments
  }
}
