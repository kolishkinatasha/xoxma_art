let context: AudioContext | undefined;
let hum: GainNode | undefined;
let muted = false;
export let powered = true;
let phase = 1;
let lastFrame = 0;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function volume() {
  if (!context || !hum) return;
  hum.gain.setTargetAtTime(
    powered && !muted && !document.hidden ? 0.009 : 0,
    context.currentTime,
    0.05,
  );
}
document.addEventListener("visibilitychange", volume);
export function unlock() {
  if (!window.AudioContext || muted) return;
  if (!context) {
    context = new AudioContext();
    hum = context.createGain();
    hum.gain.value = 0;
    hum.connect(context.destination);
    for (const [hz, level] of [
      [50, 0.6],
      [100, 1],
      [150, 0.28],
      [200, 0.11],
    ]) {
      const oscillator = context.createOscillator(),
        gain = context.createGain();
      oscillator.frequency.value = hz;
      gain.gain.value = level;
      oscillator.connect(gain).connect(hum);
      oscillator.start();
    }
    volume();
  }
  if (context.state === "suspended") void context.resume();
}
export function mute(value: boolean) {
  muted = value;
  if (!muted) unlock();
  volume();
}
export function detent() {
  if (!context || muted) return;
  const ctx = context;
  // Two short impacts of the spring and selector.
  for (const [delay, hz, peak] of [
    [0, 1450, 0.17],
    [0.032, 490, 0.12],
  ]) {
    const t = ctx.currentTime + delay;
    const buffer = ctx.createBuffer(
      1,
      Math.floor(ctx.sampleRate * 0.065),
      ctx.sampleRate,
    );
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++)
      data[i] =
        (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.008));
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    source.buffer = buffer;
    filter.type = "lowpass";
    filter.frequency.value = hz * 2;
    filter.Q.value = 3;
    gain.gain.value = peak;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(t);
  }
}
export function switchPower() {
  powered = !powered;
  detent();
  volume();
}
const still = document.createElement("canvas");
still.width = 960;
still.height = 720;
const lastPicture = still.getContext("2d")!;
export function beam(c: CanvasRenderingContext2D, now: number) {
  const dt = lastFrame ? Math.min(now - lastFrame, 100) : 0;
  lastFrame = now;
  phase = reduced.matches
    ? Number(powered)
    : Math.min(1, Math.max(0, phase + dt / (powered ? 1480 : -820)));
  if (phase === 1) return;
  if (phase > 0.58) lastPicture.drawImage(c.canvas, 0, 0);
  c.save();
  c.fillStyle = "#080a09";
  c.fillRect(0, 0, 960, 720);
  const ramp = (start: number, end: number) => {
    const t = Math.max(0, Math.min(1, (phase - start) / (end - start)));
    return t * t * (3 - 2 * t);
  };
  const brightness = ramp(0.09, 0.28),
    spread = ramp(0.29, 0.58),
    open = ramp(0.58, 1);
  const w = 12 + 948 * spread,
    h = 10 + 710 * open;
  c.translate(480, 360);
  c.globalAlpha = Math.sqrt(open);
  if (open > 0) c.drawImage(still, -480, -h / 2, 960, h);
  c.globalAlpha = brightness * 0.58 * (1 - open) ** 3;
  c.shadowColor = "#e0cbb780";
  c.shadowBlur = 14;
  c.fillStyle = "#e6ded3";
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, 5);
  c.fill();
  c.restore();
}
