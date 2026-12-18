import { soundOn } from "./sound.ts";

/**
 * A phone's haptics for the two moments the player should feel: a light tap when a camera mark
 * snaps onto the board, and a heavier double knock when the player is seen (a strike). Nothing
 * else buzzes; a cascade of opened cells would never stop.
 *
 * Android browsers have the Vibration API. iOS has none, but since iOS 18 toggling a native
 * switch (`<input type="checkbox" switch>`) plays the system's light haptic, so on iOS a hidden
 * switch is toggled instead, twice for a strike. That behaviour is WebKit's, not a documented API:
 * where it doesn't exist, nothing happens. The sound switch turns haptics off too, so one switch
 * keeps the game quiet. Nothing is stored or sent.
 */

/** Android: one short pulse, a crisp tick rather than a buzz. */
const MARK_PATTERN = [12];
/** Android: two firmer pulses with a gap, the feel of being caught. */
const STRIKE_PATTERN = [35, 70, 35];
/** iOS: the gap between the strike's two taps, close to the pattern's. */
const IOS_STRIKE_GAP_MS = 110;

/** A camera mark landed on the board. */
export function feelMark(): void {
  pulse(MARK_PATTERN, 1);
}

/** The player was seen: a strike, the third included. */
export function feelStrike(): void {
  pulse(STRIKE_PATTERN, 2);
}

function pulse(pattern: number[], iosTaps: number): void {
  if (!soundOn() || typeof navigator === "undefined") return;
  if (typeof navigator.vibrate === "function") {
    navigator.vibrate(pattern);
    return;
  }
  iosTap();
  for (let tap = 1; tap < iosTaps; tap += 1) setTimeout(iosTap, tap * IOS_STRIKE_GAP_MS);
}

/** Toggle a hidden native switch: iOS 18 and later play a light haptic for it. */
function iosTap(): void {
  const label = document.createElement("label");
  label.ariaHidden = "true";
  label.style.display = "none";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  label.append(input);
  document.head.append(label);
  label.click();
  label.remove();
}
