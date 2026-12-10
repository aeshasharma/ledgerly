let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration, type = 'sine', volume = 0.06, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + delay;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch {
    // Ignore Web Audio errors when autoplay blocked
  }
}

export function playUiSound(kind = 'click', enabled = true) {
  if (!enabled) return;
  switch (kind) {
    case 'income':
      playTone(523.25, 0.12, 'triangle', 0.07, 0);
      playTone(659.25, 0.14, 'triangle', 0.07, 0.07);
      playTone(783.99, 0.2, 'triangle', 0.07, 0.14);
      break;
    case 'expense':
      playTone(440, 0.1, 'sine', 0.06, 0);
      playTone(349.23, 0.16, 'sine', 0.06, 0.08);
      break;
    case 'success':
      playTone(587.33, 0.1, 'sine', 0.06, 0);
      playTone(880, 0.18, 'sine', 0.06, 0.08);
      break;
    case 'alert':
      playTone(311.13, 0.14, 'sawtooth', 0.04, 0);
      playTone(277.18, 0.18, 'sawtooth', 0.04, 0.12);
      break;
    case 'click':
    default:
      playTone(680, 0.05, 'sine', 0.03, 0);
      break;
  }
}
