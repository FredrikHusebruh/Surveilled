import { z } from "zod";
import * as sfx from "./sfx.ts";
import { readStored, writeStored } from "./storage.ts";

/**
 * The office's sounds in the game: a typewriter keystroke for every cell typed onto the record, a
 * camera shutter when a camera is marked, a rubber stamp's thud when a Party record is stamped
 * False, a soft tick when either is taken back, a desk lamp's click and a breath of air when a
 * number's lines light up, the folder's seal cracking and its cover swinging open, the platen's
 * ratchet when a fresh sheet is fed in, the carriage bell when a record is filed, and the
 * typewriter jamming when the player is seen (with a soft siren when that loses the record).
 *
 * The sounds themselves are synthesised in sfx.ts; this module plays them on one shared live
 * context, and only while the sound is on. The player can turn it off; that choice is a
 * per-viewer convenience kept in localStorage (the "sound" key, named in the privacy notice).
 */

const STORAGE_KEY = "sound";

let on = readStored(STORAGE_KEY, z.boolean(), true);
const listeners = new Set<() => void>();
let context: AudioContext | null = null;
let master: AudioNode | null = null;

/** Whether the sound is on. */
export function soundOn(): boolean {
  return on;
}

/** Turn the sound on or off, and remember it in this browser. */
export function setSoundOn(next: boolean): void {
  on = next;
  writeStored(STORAGE_KEY, next);
  for (const listener of listeners) listener();
}

/** For `useSyncExternalStore`: called whenever the sound is turned on or off. */
export function subscribeSound(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/**
 * Wake the audio inside a tap or key press. Browsers (iOS Safari above all) only let a page start
 * audio from a user gesture, and the sounds play later, once the server has answered.
 */
export function wakeSound(): void {
  if (on) audio();
}

/** One keystroke per typed cell, `delays` (ms from now) matching the cells' animation. */
export function typeKeys(delays: Iterable<number>): void {
  play((ctx, out, now) => sfx.typeKeys(ctx, out, now, delays));
}

/** A camera shutter: a camera was marked. */
export function shutter(): void {
  play(sfx.shutter);
}

/** A rubber stamp coming down, timed to the moment the stamp's animation hits the paper. */
export function stampThud(): void {
  play(sfx.stampThud);
}

/**
 * A fresh sheet fed into the typewriter. Only once a tap has woken the audio: a sheet that is
 * simply there when the page loads makes no sound, and the browser is never asked to start audio
 * unasked.
 */
export function feedPaper(): void {
  if (context === null || context.state !== "running") return;
  play(sfx.feedPaper);
}

/** The resistance's letter slid onto the desk. */
export function deliverLetter(): void {
  play(sfx.deliverLetter);
}

/** A soft tick: a mark or a stamp was taken back. */
export function tick(): void {
  play(sfx.tick);
}

/** A number's lines lighting up, lasting `sweepMs`, as long as the sweep on screen. */
export function lightLines(sweepMs: number): void {
  play((ctx, out, now) => sfx.lightLines(ctx, out, now, sweepMs));
}

/** Opening the sealed folder, timed to its animation. */
export function openFolder(): void {
  play(sfx.openFolder);
}

/** The lamp switched off: a number let go. */
export function lightsOff(): void {
  play(sfx.lightsOff);
}

/** The carriage bell, `delay` ms from now: the record is filed. */
export function ringBell(delay: number): void {
  play((ctx, out, now) => sfx.ringBell(ctx, out, now + delay / 1000));
}

/** The player was seen: a strike, or with `lost` the third, which also sounds the siren. */
export function seen(lost: boolean): void {
  play((ctx, out, now) => sfx.seen(ctx, out, now, lost));
}

/** Run `sound` on the shared audio graph, unless the sound is off or Web Audio is missing. */
function play(sound: (ctx: BaseAudioContext, out: AudioNode, now: number) => void): void {
  const ctx = on ? audio() : null;
  if (ctx === null || master === null) return;
  sound(ctx, master, ctx.currentTime);
}

/** The shared audio graph, created on first use. Null where Web Audio is missing. */
function audio(): AudioContext | null {
  if (typeof AudioContext === "undefined") return null;
  if (context === null) {
    context = new AudioContext();
    master = sfx.masterBus(context);
  }
  if (context.state === "suspended") void context.resume();
  return context;
}
