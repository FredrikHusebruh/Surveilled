import type { Daily, Level, Standing } from "../api/schemas.ts";
import { formatClock, romanNumeral, standingShareRank } from "./copy.ts";

/**
 * The spoiler-free result card players paste into chats (design.md, "Growth and money surfaces"),
 * written as an intercepted Ministry telegram. Short like other daily games' cards: the first line
 * carries the result, because it is often all a chat preview shows. No board positions, no spaced
 * columns (chat apps use proportional fonts) and no emoji. Example:
 *
 *   SURVEILLED #34 — REGIME TOPPLED
 *   RECORDS ■■■■  TIME 20:45  SCORE 22:45
 *   TOP 8% OF 1,204 INSIDERS. STOP.
 *   TOPPLED 3 DAYS RUNNING. STOP.
 *   https://example.org
 *
 * The score and the ranking join once the standing has arrived; the ranking only when enough
 * insiders have finished to compare.
 */
export function shareText(daily: Daily, streakDays: number, link: string, standing: Standing | null): string {
  const figures = [`RECORDS ${daily.levels.map(levelMark).join("")}`, `TIME ${formatClock(totalSeconds(daily))}`];
  if (standing !== null) figures.push(`SCORE ${formatClock(standing.totalSeconds)}`);

  const lines = [`SURVEILLED #${daily.dayNumber} — ${verdict(daily)}`, figures.join("  ")];
  const rank = standing !== null && standing.comparable ? standingShareRank(standing) : null;
  if (rank !== null) lines.push(`${rank.toUpperCase()}. STOP.`);
  if (daily.outcome === "toppled" && streakDays >= 2) lines.push(`TOPPLED ${streakDays} DAYS RUNNING. STOP.`);
  lines.push(link);
  return lines.join("\n");
}

/** Seconds spent across every opened record of the day. */
export function totalSeconds(daily: Daily): number {
  return daily.levels.reduce((sum, level) => sum + (level.game?.elapsedSeconds ?? 0), 0);
}

/** ■ filed, □ seen, · not reached. */
function levelMark(level: Level): string {
  if (level.state === "filed") return "■";
  if (level.state === "seen") return "□";
  return "·";
}

function verdict(daily: Daily): string {
  if (daily.outcome === "toppled") return "REGIME TOPPLED";
  const seenAt = daily.levels.findIndex((level) => level.state === "seen");
  if (seenAt >= 0) return `SEEN ON LEVEL ${romanNumeral(seenAt)}`;
  return "UNDER OBSERVATION";
}
