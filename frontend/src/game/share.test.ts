import { describe, expect, test } from "vitest";
import type { Daily, Game, Level, LevelState, Standing } from "../api/schemas.ts";
import { shareText } from "./share.ts";

const LINK = "https://example.org";

function level(index: number, state: LevelState, elapsedSeconds = 0): Level {
  const game: Game | null =
    state === "filed" || state === "seen"
      ? {
          recordNo: index,
          rows: 1,
          cols: 1,
          lies: false,
          cameraCount: 1,
          rating: 1,
          status: state === "filed" ? "won" : "lost",
          strikes: 0,
          maxStrikes: 3,
          hints: 0,
          elapsedSeconds,
          cells: [{ kind: "hidden" }],
          sightLines: [[]],
        }
      : null;
  return { level: index, name: `Level ${index}`, brief: "", state, game };
}

function daily(outcome: Daily["outcome"], levels: Level[]): Daily {
  return { day: "2026-11-26", dayNumber: 34, outcome, hintsAvailable: [], levels };
}

function standing(overrides: Partial<Standing>): Standing {
  return {
    day: "2026-11-26",
    dayNumber: 34,
    levels: [],
    totalSeconds: 1365,
    players: 1204,
    aheadOf: 1100,
    topPercent: 8,
    beatPercent: 92,
    furtherPercent: 0,
    comparable: true,
    levelsFiled: 4,
    scoreSeconds: 1365,
    reached: [0, 0, 0, 0, 1204],
    curve: { lowSeconds: 0, highSeconds: 2000, counts: [1] },
    ...overrides,
  };
}

const toppled = daily("toppled", [level(1, "filed", 48), level(2, "filed", 135), level(3, "filed", 302), level(4, "filed", 760)]);
const seenOnThree = daily("out", [level(1, "filed", 60), level(2, "filed", 200), level(3, "seen", 175), level(4, "locked")]);

describe("shareText", () => {
  test("a toppled day with its standing and streak reads as a telegram", () => {
    expect(shareText(toppled, 3, LINK, standing({}))).toBe(
      [
        "SURVEILLED #34 — REGIME TOPPLED",
        "RECORDS ■■■■  TIME 20:45  SCORE 22:45",
        "TOP 8% OF 1,204 INSIDERS. STOP.",
        "TOPPLED 3 DAYS RUNNING. STOP.",
        LINK,
      ].join("\n"),
    );
  });

  test("before the standing arrives there is no score or ranking", () => {
    expect(shareText(seenOnThree, 0, LINK, null)).toBe(
      ["SURVEILLED #34 — SEEN ON LEVEL III", "RECORDS ■■□·  TIME 07:15", LINK].join("\n"),
    );
  });

  test("too few insiders to compare keeps the score but drops the ranking", () => {
    const card = shareText(toppled, 1, LINK, standing({ comparable: false, players: 2 }));
    expect(card).toContain("SCORE 22:45");
    expect(card).not.toContain("INSIDERS");
    expect(card).not.toContain("DAYS RUNNING");
  });
});
