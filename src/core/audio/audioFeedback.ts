let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Plays a gentle wooden-bead click synthesized locally (offline-ready, no external audio files).
 */
export function playTasbihClick(completed = false): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = completed ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(completed ? 520 : 340, now);
    osc.frequency.exponentialRampToValueAtTime(completed ? 780 : 120, now + (completed ? 0.16 : 0.045));

    gain.gain.setValueAtTime(completed ? 0.08 : 0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (completed ? 0.22 : 0.05));

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (completed ? 0.24 : 0.06));
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

export function triggerHaptic(pattern: number | number[] = 12): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Haptics not permitted or unavailable
    }
  }
}
