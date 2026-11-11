// Original, short answer cues. No context or sound is created before answering.
export function createQuizSounds() {
  let context: AudioContext | null = null;
  const active = new Set<OscillatorNode>();
  const stop = () => {
    active.forEach(oscillator => { try { oscillator.stop(); } catch { /* already stopped */ } });
    active.clear();
  };
  return {
    stop,
    dispose() { stop(); if (context) void context.close().catch(() => {}); context = null; },
    play(correct: boolean) {
      try {
        if (typeof window === 'undefined' || !window.AudioContext) return;
        context ??= new window.AudioContext();
        if (context.state === 'suspended') void context.resume().catch(() => {});
        const notes = correct ? [523.25, 659.25, 783.99] : [293.66, 261.63];
        notes.forEach((frequency, index) => {
          if (!context) return;
          const oscillator = context.createOscillator();
          const envelope = context.createGain();
          const time = context.currentTime + index * 0.09;
          oscillator.type = 'sine';
          oscillator.frequency.value = frequency;
          envelope.gain.setValueAtTime(0.0001, time);
          envelope.gain.linearRampToValueAtTime(correct ? 0.09 : 0.045, time + 0.018);
          envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.24);
          oscillator.connect(envelope).connect(context.destination);
          active.add(oscillator);
          oscillator.onended = () => { active.delete(oscillator); oscillator.disconnect(); envelope.disconnect(); };
          oscillator.start(time);
          oscillator.stop(time + 0.25);
        });
      } catch { /* visual feedback remains available if audio is unsupported */ }
    },
  };
}