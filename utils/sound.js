// Single reusable Audio instance for UI click sound
let clickAudio = null;
let audioCtx = null;

export const playClickSound = () => {
  if (typeof window === 'undefined') return;

  try {
    if (!clickAudio) {
      clickAudio = new Audio('/sounds/click.mp3');
      clickAudio.volume = 0.25; // Soft, premium level
    }
    
    // Reset play state to ensure immediate trigger on quick repeat clicks
    clickAudio.currentTime = 0;
    const playPromise = clickAudio.play();

    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Fallback: Web Audio API synth if audio element is blocked
        playSynthClick();
      });
    }
  } catch (err) {
    playSynthClick();
  }
};

const playSynthClick = () => {
  try {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, audioCtx.currentTime + 0.03);

    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.03);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.03);
  } catch (e) {
    // Ignore context errors
  }
};

// A synthesized "mi-aow": a sawtooth voice through two formant filters gliding from "ee" to "ah" to "ow",
// with a rise-and-fall pitch and a little vibrato. No audio file to load or license.
// pitch: 1 is a grown cat; higher sounds smaller. Call only from a click (browsers block audio before one).
export const playMeow = (pitch = 1) => {
  if (typeof window === 'undefined') return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const ctx = audioCtx;
    const t = ctx.currentTime;
    const dur = 0.62;
    const f0 = 520 * pitch;

    const voice = ctx.createOscillator();
    voice.type = 'sawtooth';
    voice.frequency.setValueAtTime(f0 * 0.85, t);
    voice.frequency.linearRampToValueAtTime(f0 * 1.35, t + 0.18);
    voice.frequency.linearRampToValueAtTime(f0 * 1.15, t + 0.38);
    voice.frequency.exponentialRampToValueAtTime(f0 * 0.7, t + dur);

    const vibrato = ctx.createOscillator();
    const vibratoDepth = ctx.createGain();
    vibrato.frequency.value = 6;
    vibratoDepth.gain.value = 9;
    vibrato.connect(vibratoDepth).connect(voice.frequency);

    // mouth shape: two formants, "ee" (400 / 2600 Hz) -> "ah" (900 / 1300) -> "ow" (600 / 900)
    const formant = (q, points, level) => {
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = q;
      f.frequency.setValueAtTime(points[0], t);
      f.frequency.linearRampToValueAtTime(points[1], t + 0.25);
      f.frequency.linearRampToValueAtTime(points[2], t + dur);
      const g = ctx.createGain();
      g.gain.value = level;
      voice.connect(f).connect(g);
      return g;
    };
    const soften = ctx.createBiquadFilter();
    soften.type = 'lowpass';
    soften.frequency.value = 3800;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(0.32, t + 0.05);
    amp.gain.linearRampToValueAtTime(0.24, t + 0.4);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    formant(6, [400, 900, 600], 1).connect(soften);
    formant(8, [2600, 1300, 900], 0.6).connect(soften);
    soften.connect(amp).connect(ctx.destination);

    voice.start(t);
    vibrato.start(t);
    voice.stop(t + dur + 0.05);
    vibrato.stop(t + dur + 0.05);
  } catch (e) {
    // no audio: the cat still reacts visually
  }
};
