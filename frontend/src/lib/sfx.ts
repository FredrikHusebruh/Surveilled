/**
 * The office's sounds as pure synthesis: each one schedules its nodes on any audio context at a
 * given time (`at`, in the context's seconds) into `out`. The game plays them live through
 * sound.ts, which owns the on/off switch and the shared context; the marketing films render the
 * very same sounds on an OfflineAudioContext into their sound stem (`videos/films/tools/
 * sfx-stem.ts`, kept on the owner's machine and out of git), so a film sounds exactly like the game.
 */

/** Keystrokes closer together than this merge into one, so a cascade patters instead of buzzing. */
const MIN_GAP_MS = 18;
/** A cascade's patter never runs to more keystrokes than this. */
const MAX_KEYS = 16;

/**
 * The master chain every sound plays into: a compressor keeps a fast cascade from clipping when
 * keystrokes overlap, then the overall level. Returns the node to play into.
 */
export function masterBus(ctx: BaseAudioContext, destination: AudioNode = ctx.destination): AudioNode {
  const compressor = ctx.createDynamicsCompressor();
  const gain = ctx.createGain();
  gain.gain.value = 0.5;
  compressor.connect(gain).connect(destination);
  return compressor;
}

/** One keystroke per typed cell, `delays` (ms after `at`) matching the cells' animation. */
export function typeKeys(ctx: BaseAudioContext, out: AudioNode, at: number, delays: Iterable<number>): void {
  let last = -Infinity;
  let count = 0;
  for (const delay of [...delays].sort((a, b) => a - b)) {
    if (delay - last < MIN_GAP_MS || count === MAX_KEYS) continue;
    keystroke(ctx, out, at + delay / 1000, count === 0 ? 1 : 0.6 + Math.random() * 0.3);
    last = delay;
    count += 1;
  }
}

/**
 * One typewriter keystroke, built like the shutter from short, hard clicks: the typebar's impact
 * on the platen, the clack of metal ringing at two narrow resonances (a little different each
 * time, as no two keys sound alike), a small, short knock of the platen, and the escapement's
 * tick as the carriage steps on a space.
 */
export function keystroke(ctx: BaseAudioContext, out: AudioNode, at: number, accent: number): void {
  const pitch = 0.9 + Math.random() * 0.2;
  burst(ctx, out, at, { type: "highpass", frequency: 1800, q: 0.7, level: 0.9 * accent, decay: 0.008 });
  burst(ctx, out, at, { type: "bandpass", frequency: 1350 * pitch, q: 9, level: 1.6 * accent, decay: 0.045 });
  burst(ctx, out, at, { type: "bandpass", frequency: 3100 * pitch, q: 10, level: 1 * accent, decay: 0.03 });
  thump(ctx, out, at, { from: 220, to: 110, level: 0.25 * accent, decay: 0.025 });
  burst(ctx, out, at + 0.028, { type: "highpass", frequency: 4500, q: 0.8, level: 0.3 * accent, decay: 0.006 });
}

/** A camera shutter: a camera was marked. Two quick mechanical clicks, open and shut. */
export function shutter(ctx: BaseAudioContext, out: AudioNode, at: number): void {
  burst(ctx, out, at, { type: "highpass", frequency: 3200, q: 0.8, level: 0.7, decay: 0.018 });
  thump(ctx, out, at, { from: 260, to: 120, level: 0.25, decay: 0.03 });
  burst(ctx, out, at + 0.055, { type: "bandpass", frequency: 1900, q: 1.2, level: 0.45, decay: 0.03 });
}

/** When the False stamp's thunk (index.css) hits the paper, in seconds after it starts. */
export const STAMP_LANDS_S = 0.16;

/**
 * A rubber stamp coming down: a low thud and a muffled smack, `STAMP_LANDS_S` after `at`, the
 * moment the thunk animation started at `at` hits the paper.
 */
export function stampThud(ctx: BaseAudioContext, out: AudioNode, at: number): void {
  const lands = at + STAMP_LANDS_S;
  thump(ctx, out, lands, { from: 120, to: 42, level: 0.85, decay: 0.2 });
  burst(ctx, out, lands, { type: "lowpass", frequency: 650, q: 0.7, level: 0.8, decay: 0.09 });
  burst(ctx, out, lands, { type: "bandpass", frequency: 3000, q: 2, level: 0.15, decay: 0.012 });
}

/** How many teeth of the platen's ratchet click past as a fresh sheet is fed in. */
const FEED_CLICKS = 7;

/** A fresh sheet fed into the typewriter: the platen knob's ratchet over the low roll of the platen. */
export function feedPaper(ctx: BaseAudioContext, out: AudioNode, at: number): void {
  thump(ctx, out, at, { from: 140, to: 80, level: 0.12, decay: 0.2 });
  for (let k = 0; k < FEED_CLICKS; k++) {
    const click = at + 0.02 + k * 0.03 + Math.random() * 0.004;
    burst(ctx, out, click, { type: "bandpass", frequency: k % 2 === 0 ? 2600 : 2200, q: 3, level: 0.16, decay: 0.012 });
  }
}

const LETTER_SLIDE_S = 0.42;

/**
 * The resistance's letter slid onto the desk: a dry paper hiss as it slides, and a soft pat as it
 * comes to rest. Not the platen's ratchet: nobody typed it here.
 */
export function deliverLetter(ctx: BaseAudioContext, out: AudioNode, at: number): void {
  swell(ctx, out, at, { type: "bandpass", from: 2400, to: 4000, q: 0.7, level: 0.05, attack: 0.08, length: LETTER_SLIDE_S });
  thump(ctx, out, at + LETTER_SLIDE_S, { from: 160, to: 90, level: 0.08, decay: 0.05 });
}

/** A soft tick: a mark or a stamp was taken back. */
export function tick(ctx: BaseAudioContext, out: AudioNode, at: number): void {
  burst(ctx, out, at, { type: "bandpass", frequency: 1500, q: 1.5, level: 0.3, decay: 0.02 });
}

/**
 * A number's lines lighting up: the soft click of a desk-lamp switch, then a faint breath of air
 * rising in pitch as the light sweeps outward, lasting `sweepMs`, as long as the sweep on screen.
 * Kept well below the keystroke, since it answers every tap on a number.
 */
export function lightLines(ctx: BaseAudioContext, out: AudioNode, at: number, sweepMs: number): void {
  burst(ctx, out, at, { type: "bandpass", frequency: 2200, q: 3, level: 0.18, decay: 0.012 });
  thump(ctx, out, at, { from: 320, to: 220, level: 0.06, decay: 0.02 });
  swell(ctx, out, at, { type: "bandpass", from: 700, to: 2600, q: 1.5, level: 0.05, attack: 0.04, length: 0.09 + sweepMs / 1000 });
}

/** The lamp switched off: a number let go. A softer click than switching it on. */
export function lightsOff(ctx: BaseAudioContext, out: AudioNode, at: number): void {
  burst(ctx, out, at, { type: "bandpass", frequency: 1700, q: 3, level: 0.12, decay: 0.01 });
}

/** When the folder's animations (index.css) start, in seconds after the tap. */
const COVER_SWINGS_S = 0.22;
const COVER_SWING_S = 0.6;
const ORDERS_LIFT_S = 0.75;
const ORDERS_LIFT_LENGTH_S = 0.45;
const WAX_CRUMBS = 5;

/**
 * Opening the sealed folder, timed to its animation: the wax seal cracks (a sharp snap, crumbs
 * of wax and a dull give), the manila cover swings open with a soft flap and a breath of air,
 * then the orders slide out of the folder with a dry paper hiss.
 */
export function openFolder(ctx: BaseAudioContext, out: AudioNode, at: number): void {
  burst(ctx, out, at, { type: "highpass", frequency: 2800, q: 0.7, level: 0.55, decay: 0.015 });
  burst(ctx, out, at + 0.012, { type: "bandpass", frequency: 1200, q: 1, level: 0.45, decay: 0.04 });
  thump(ctx, out, at, { from: 180, to: 70, level: 0.3, decay: 0.07 });
  for (let k = 0; k < WAX_CRUMBS; k++) {
    const crumb = at + 0.025 + Math.random() * 0.09;
    burst(ctx, out, crumb, { type: "highpass", frequency: 3500, q: 0.8, level: 0.12 + Math.random() * 0.1, decay: 0.008 });
  }
  const cover = at + COVER_SWINGS_S;
  thump(ctx, out, cover, { from: 150, to: 90, level: 0.1, decay: 0.05 });
  swell(ctx, out, cover, { type: "bandpass", from: 320, to: 900, q: 0.8, level: 0.09, attack: 0.25, length: COVER_SWING_S });
  const orders = at + ORDERS_LIFT_S;
  swell(ctx, out, orders, { type: "bandpass", from: 2600, to: 4200, q: 0.7, level: 0.045, attack: 0.1, length: ORDERS_LIFT_LENGTH_S });
}

/** The carriage bell: the record is filed. */
export function ringBell(ctx: BaseAudioContext, out: AudioNode, at: number): void {
  // A bell is inharmonic: a strong fundamental and fainter, faster-dying partials above it.
  for (const [ratio, level, decay] of [
    [1, 0.22, 1.6],
    [2.76, 0.07, 0.7],
    [5.4, 0.03, 0.3],
  ] as const) {
    const osc = ctx.createOscillator();
    osc.frequency.value = 1760 * ratio;
    osc.connect(envelope(ctx, out, at, level, decay));
    osc.start(at);
    osc.stop(at + decay + 0.05);
  }
}

/**
 * The player was seen: a strike, or with `lost` the third, which also sounds the siren. The
 * typewriter jams: four typebars crash together within a few milliseconds, scraping, and the bell
 * is struck sour (two tones a semitone apart).
 */
export function seen(ctx: BaseAudioContext, out: AudioNode, at: number, lost: boolean): void {
  for (let key = 0; key < 4; key++) keystroke(ctx, out, at + Math.random() * 0.025, 0.8);
  burst(ctx, out, at + 0.02, { type: "bandpass", frequency: 2200, q: 3, level: 0.5, decay: 0.15 });
  for (const frequency of [1760, 1865]) {
    const osc = ctx.createOscillator();
    osc.frequency.value = frequency;
    osc.connect(envelope(ctx, out, at + 0.06, 0.12, 0.8));
    osc.start(at + 0.06);
    osc.stop(at + 0.9);
  }
  if (lost) siren(ctx, out, at);
}

/** Each light of the overlay's siren (AlarmOverlay.tsx) shows for this long. */
const SIREN_HALF_S = 0.4;
/** The siren sounds for the first two of the lights' four cycles, then has faded out. */
const SIREN_STEPS = 4;
const SIREN_HIGH = 700;
const SIREN_LOW = 560;

/**
 * The loss siren, kept in the distance: a soft police two-tone (a rounded triangle wave, low and
 * quiet), high while the red light shows and low while the blue does. It sounds for the first two
 * cycles of the lights and fades out under them; the lights carry on in silence.
 */
function siren(ctx: BaseAudioContext, out: AudioNode, at: number): void {
  const end = at + SIREN_STEPS * SIREN_HALF_S;
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(SIREN_HIGH, at);
  for (let step = 1; step < SIREN_STEPS; step++) {
    const change = at + step * SIREN_HALF_S;
    const [held, next] = step % 2 === 0 ? [SIREN_LOW, SIREN_HIGH] : [SIREN_HIGH, SIREN_LOW];
    // Hold the note until just before the light changes, then glide to the next.
    osc.frequency.setValueAtTime(held, change - 0.04);
    osc.frequency.linearRampToValueAtTime(next, change);
  }
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1400;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(0.035, at + 0.12);
  gain.gain.setValueAtTime(0.035, at + 0.8);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  osc.connect(filter).connect(gain).connect(out);
  osc.start(at);
  osc.stop(end + 0.02);
}

/** A gain that strikes to `level` at `at` and dies away exponentially over `decay` seconds. */
function envelope(ctx: BaseAudioContext, out: AudioNode, at: number, level: number, decay: number): GainNode {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(level, at + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  gain.connect(out);
  return gain;
}

type Burst = { type: BiquadFilterType; frequency: number; q: number; level: number; decay: number };

/** A filtered crack of noise: the hard edge of a strike. */
function burst(ctx: BaseAudioContext, out: AudioNode, at: number, { type, frequency, q, level, decay }: Burst): void {
  const noise = noiseFor(ctx).short;
  const source = ctx.createBufferSource();
  source.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = q;
  source.connect(filter).connect(envelope(ctx, out, at, level, decay));
  source.start(at);
  source.stop(at + Math.min(decay + 0.02, noise.duration));
}

type Swell = { type: BiquadFilterType; from: number; to: number; q: number; level: number; attack: number; length: number };

/**
 * A breath of filtered noise that swells over `attack` and dies away by `length` seconds, its
 * filter gliding from `from` to `to` Hz: air moving, a lamp's light spreading, paper sliding.
 */
function swell(ctx: BaseAudioContext, out: AudioNode, at: number, { type, from, to, q, level, attack, length }: Swell): void {
  const source = ctx.createBufferSource();
  // A long stretch of noise: a short one looped repeats audibly, a flutter under the sound.
  source.buffer = noiseFor(ctx).long;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + length);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(level, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(filter).connect(gain).connect(out);
  source.start(at);
  source.stop(at + length + 0.02);
}

type Thump = { from: number; to: number; level: number; decay: number };

/** A short tone falling in pitch: the body of a blow. */
function thump(ctx: BaseAudioContext, out: AudioNode, at: number, { from, to, level, decay }: Thump): void {
  const osc = ctx.createOscillator();
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + decay * 0.8);
  osc.connect(envelope(ctx, out, at, level, decay));
  osc.start(at);
  osc.stop(at + decay + 0.02);
}

/** Noise for the bursts: long enough for the longest. */
const SHORT_NOISE_S = 0.12;
/** Noise for the swells: longer than any of them, so the loop never repeats within one. */
const LONG_NOISE_S = 2;

type Noise = { short: AudioBuffer; long: AudioBuffer };
/** Each context's noise, made once: a buffer belongs to the context that made it. */
const noises = new WeakMap<BaseAudioContext, Noise>();

function noiseFor(ctx: BaseAudioContext): Noise {
  let noise = noises.get(ctx);
  if (noise === undefined) {
    noise = { short: whiteNoise(ctx, SHORT_NOISE_S), long: whiteNoise(ctx, LONG_NOISE_S) };
    noises.set(ctx, noise);
  }
  return noise;
}

/** `seconds` of white noise. */
function whiteNoise(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}
