// Gobble Dash — all sound is synthesised with WebAudio, no audio files.
// One clear job: gobbles, chimes, thuds and the farmer's yell.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    gobble() {
      // Two quick descending clucks: the turkey's signature sound.
      tone(420, 0.09, 'square', 0.12, 0, 300);
      tone(340, 0.09, 'square', 0.12, 0.1, 240);
      tone(300, 0.12, 'square', 0.1, 0.2, 200);
    },
    jump() {
      tone(280, 0.16, 'sine', 0.14, 0, 560);
    },
    dash() {
      tone(180, 0.18, 'sawtooth', 0.08, 0, 720);
    },
    corn() {
      tone(880, 0.09, 'sine', 0.14);
      tone(1320, 0.14, 'sine', 0.12, 0.08);
    },
    thud() {
      tone(140, 0.22, 'triangle', 0.22, 0, 60);
    },
    spotted() {
      tone(520, 0.12, 'square', 0.14, 0, 780);
      tone(520, 0.12, 'square', 0.14, 0.14, 780);
    },
    yell() {
      tone(220, 0.35, 'sawtooth', 0.16, 0, 110);
      tone(330, 0.3, 'sawtooth', 0.12, 0.1, 165);
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.14, i * 0.12));
    },
  };
}
