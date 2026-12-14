type ChimeType = 'start' | 'mid' | 'hour' | 'complete';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(freq: number, duration: number, volume = 0.12): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export function playChime(type: ChimeType): void {
  if (type === 'start') {
    playTone(523.25, 0.16);
  } else if (type === 'mid') {
    playTone(440, 0.15);
    window.setTimeout(() => playTone(554.37, 0.18), 150);
  } else if (type === 'hour') {
    playTone(587.33, 0.12);
    window.setTimeout(() => playTone(587.33, 0.12), 120);
  } else if (type === 'complete') {
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      window.setTimeout(() => playTone(freq, 0.24, 0.14), idx * 140);
    });
  }
}
