let audioCtx = null;

function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

export function resumeAudio() {
  const ctx = getCtx();
  if (ctx.state === 'suspended') ctx.resume();
}

function playTone(freq, duration, type = 'sine', volume = 0.15, detune = 0) {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  osc.detune.value = detune;
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
}

export function playCrack(force = 0.5) {
  const ctx = getCtx();
  // White noise burst for crack
  const bufferSize = ctx.sampleRate * 0.08;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.value = 0.2 * force;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 2000 + force * 4000;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

export function playChime(note = 0) {
  const freqs = [523, 587, 659, 698, 784, 880, 988, 1047];
  const freq = freqs[note % freqs.length];
  playTone(freq, 0.6, 'sine', 0.1);
  playTone(freq * 2, 0.3, 'sine', 0.05);
}

export function playBloom() {
  playTone(440, 0.8, 'sine', 0.08);
  setTimeout(() => playTone(554, 0.6, 'sine', 0.06), 100);
  setTimeout(() => playTone(659, 0.5, 'sine', 0.05), 200);
}

export function playMenuTap() {
  playTone(800, 0.1, 'sine', 0.08);
}

export function vibrate(ms = 30) {
  if (navigator.vibrate) navigator.vibrate(ms);
}
