import type { AdhanToneId } from '../../domain/models';

export const ADHAN_TONES: Array<{
  id: AdhanToneId;
  nameAr: string;
  descriptionAr: string;
}> = [
  {
    id: 'makkah_soft',
    nameAr: 'نغمة الحرم الهادئة',
    descriptionAr: 'تدرّج مقام حجاز لطيف يذكّر بمطلع الأذان',
  },
  {
    id: 'madinah_calm',
    nameAr: 'نسيم المدينة',
    descriptionAr: 'نغمة هادئة متزنة بطابع روحاني دافئ',
  },
  {
    id: 'fajr_chime',
    nameAr: 'رنين الفجر اللطيف',
    descriptionAr: 'ثلاث نغمات قصيرة صافية لا تزعج السكون',
  },
  {
    id: 'silent',
    nameAr: 'صامت (إشعار نصي فقط)',
    descriptionAr: 'بدون صوت تنبيه عند دخول الوقت',
  },
];

let audioCtx: AudioContext | null = null;
let stopTimer: number | null = null;
let activeNodes: AudioNode[] = [];

function ensureCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function stopAdhanChime(): void {
  if (stopTimer !== null) {
    window.clearTimeout(stopTimer);
    stopTimer = null;
  }
  activeNodes.forEach((node) => {
    try {
      if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
        (node as OscillatorNode).stop();
      }
      node.disconnect();
    } catch {
      // Ignore stopped nodes
    }
  });
  activeNodes = [];
}

/**
 * Offline synthesized melodic chime inspired by traditional Hijaz/Bayati call cadences.
 */
export function playAdhanChime(
  tone: AdhanToneId,
  volume = 0.65,
  onEnded?: () => void
): void {
  stopAdhanChime();
  if (tone === 'silent') {
    onEnded?.();
    return;
  }

  const ctx = ensureCtx();
  if (!ctx) {
    onEnded?.();
    return;
  }

  const safeVol = Math.max(0.05, Math.min(1, volume)) * 0.14;
  const now = ctx.currentTime + 0.04;

  // Frequencies (Hz) for serene offline chimes
  const sequences: Record<Exclude<AdhanToneId, 'silent'>, Array<[number, number, number]>> = {
    // [freq, startSec, durationSec]
    makkah_soft: [
      [293.66, 0.0, 0.9],  // D4
      [311.13, 0.85, 0.75], // Eb4 (Hijaz feel)
      [369.99, 1.55, 1.1], // F#4
      [392.0, 2.6, 1.35],  // G4
      [369.99, 3.9, 0.9],  // F#4
      [293.66, 4.75, 1.6], // D4 settle
    ],
    madinah_calm: [
      [329.63, 0.0, 1.0],  // E4
      [392.0, 0.95, 1.1],  // G4
      [440.0, 2.0, 1.4],   // A4
      [392.0, 3.35, 0.95], // G4
      [329.63, 4.25, 1.5], // E4
    ],
    fajr_chime: [
      [523.25, 0.0, 0.7],  // C5
      [659.25, 0.55, 0.9], // E5
      [783.99, 1.15, 1.5], // G5
    ],
  };

  const notes = sequences[tone];
  let maxEnd = 0;

  notes.forEach(([freq, startOffset, duration]) => {
    const start = now + startOffset;
    const end = start + duration;
    maxEnd = Math.max(maxEnd, startOffset + duration);

    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    harm.type = 'triangle';
    harm.frequency.setValueAtTime(freq * 2, start);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.18, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(safeVol, start + 0.14);
    gain.gain.exponentialRampToValueAtTime(safeVol * 0.65, end - 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(filter);
    harm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    harm.start(start);
    osc.stop(end + 0.05);
    harm.stop(end + 0.05);
    activeNodes.push(osc, harm, gain, filter, harmGain);
  });

  stopTimer = window.setTimeout(() => {
    stopAdhanChime();
    onEnded?.();
  }, Math.ceil((maxEnd + 0.2) * 1000));
}

// ==================== Arabic TTS Recitation Helper ====================

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopArabicSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore errors
  }
}

export function speakArabicText(
  text: string,
  rate = 0.9,
  onEnd?: () => void,
  onError?: () => void
): boolean {
  if (!isSpeechSupported()) {
    onError?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const cleaned = text.replace(/۝/g, '، ').replace(/\n+/g, ' ');
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'ar-SA';
    utterance.rate = Math.max(0.65, Math.min(1.25, rate));

    const voices = window.speechSynthesis.getVoices();
    const arabicVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('ar-sa')) ??
      voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (arabicVoice) {
      utterance.voice = arabicVoice;
    }

    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onError?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onError?.();
    return false;
  }
}
