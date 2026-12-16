// Cartoon punch sound, synthesised with the Web Audio API (no audio file to download or license).
// Same recipe as playPunch() in public/home.js (homepage) — keep them in sync.
//   1. "bonk": a sine whose pitch drops fast (body of the hit)
//   2. "slap": a short burst of band-passed noise (the crack)
//   3. "pow": a tiny triangle chirp (cartoon snap)
// Must be called from a user gesture (click/tap): browsers only allow audio after one.

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

export function playPunch(): void {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime;

    const out = ctx.createGain();
    out.gain.value = 0.35; // master volume
    out.connect(ctx.destination);

    // 1. bonk
    const bonk = ctx.createOscillator();
    bonk.type = "sine";
    bonk.frequency.setValueAtTime(220, t);
    bonk.frequency.exponentialRampToValueAtTime(45, t + 0.14);
    const bonkGain = ctx.createGain();
    bonkGain.gain.setValueAtTime(0.0001, t);
    bonkGain.gain.exponentialRampToValueAtTime(1, t + 0.005);
    bonkGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    bonk.connect(bonkGain).connect(out);
    bonk.start(t);
    bonk.stop(t + 0.24);

    // 2. slap
    if (!noise) {
      const len = Math.floor(ctx.sampleRate * 0.09);
      noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    }
    const slap = ctx.createBufferSource();
    slap.buffer = noise;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 1600;
    band.Q.value = 0.9;
    const slapGain = ctx.createGain();
    slapGain.gain.value = 0.9;
    slap.connect(band).connect(slapGain).connect(out);
    slap.start(t);

    // 3. pow
    const pow = ctx.createOscillator();
    pow.type = "triangle";
    pow.frequency.setValueAtTime(1300, t);
    pow.frequency.exponentialRampToValueAtTime(380, t + 0.07);
    const powGain = ctx.createGain();
    powGain.gain.setValueAtTime(0.25, t);
    powGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    pow.connect(powGain).connect(out);
    pow.start(t);
    pow.stop(t + 0.09);
  } catch {
    // Audio is a bonus: never let it break a click.
  }
}
