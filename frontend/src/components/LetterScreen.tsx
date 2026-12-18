import { useEffect } from "react";
import type { ReactNode } from "react";
import { deliverLetter } from "../lib/sound.ts";
import { Desk } from "./Desk.tsx";

type Props = {
  dayNumber: number;
  day: string;
  toppled: boolean;
  recordNo: number;
  notice?: ReactNode;
  /** The letter's buttons, side by side under it. */
  actions: ReactNode;
  /** The letter itself (`Report`). */
  children: ReactNode;
};

/**
 * A letter from the resistance on the desk, once a record has closed: the typewriter sinks out of
 * view and the letter slides up in its place with a paper hiss, a finished document like the
 * orders (white paper, a full ink edge, two fold creases), never typed in the machine. It scrolls
 * inside itself, so its buttons stay in view under it. One screen tall, like the desk.
 */
export function LetterScreen({ dayNumber, day, toppled, recordNo, notice, actions, children }: Props) {
  useEffect(() => {
    // The hiss belongs to the slide: with reduced motion the letter simply appears, in silence,
    // like the folder (useRecordOpening).
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) deliverLetter();
  }, []);

  return (
    <div className="relative z-10 motion-safe:animate-deliver">
      <Desk dayNumber={dayNumber} day={day} toppled={toppled} recordNo={recordNo} notice={notice} fixedHeight>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-[1.5px] border-ink bg-paper">
          <div className="relative">
            {/* The creases of a letter folded in three. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/3 border-t border-ink/10" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-2/3 border-t border-ink/10" />
            {children}
          </div>
        </div>
        <div className="flex gap-(--space-2)">{actions}</div>
      </Desk>
    </div>
  );
}
