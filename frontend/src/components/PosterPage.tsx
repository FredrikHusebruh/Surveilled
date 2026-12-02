import { useId } from "react";
import type { ReactNode } from "react";
import { POSTER, TRAINING } from "../game/copy.ts";
import { Button } from "./Button.tsx";
import { PageFooter } from "./PageFooter.tsx";
import { Poster } from "./Poster.tsx";

type Props = {
  dayNumber: number | null;
  /** At the foot, above the privacy link: the cookie notice until it is acknowledged. */
  notice?: ReactNode;
  /** Goes on to wherever the day is: the sealed folder, the orders or the record in play. */
  onReport: () => void;
  /** Plays training record I, leading on through IV. */
  onTraining: () => void;
};

/**
 * The start page, shown on every visit before the desk: the Ministry's poster on a corridor wall,
 * with Report for duty
 * and How to play under it, then the cookie notice and the privacy link. One screen tall; the
 * poster is sized by the screen's height as well as its width.
 */
export function PosterPage({ dayNumber, notice, onReport, onTraining }: Props) {
  return (
    <div className="relative mx-auto flex h-dvh max-w-(--sheet-max) flex-col gap-(--space-4) px-(--space-5) py-(--space-4)">
      <Wall />
      <div className="relative flex min-h-0 flex-1 items-center">
        <Poster dayNumber={dayNumber} />
      </div>
      <div className="relative flex gap-(--space-2)">
        <Button primary className="flex-1" onClick={onReport}>
          {POSTER.report}
        </Button>
        <Button className="flex-1" onClick={onTraining}>
          {TRAINING.open}
        </Button>
      </div>
      <div className="relative grid gap-(--space-4)">
        {notice}
        <PageFooter />
      </div>
    </div>
  );
}

/**
 * The corridor wall the poster hangs on: concrete blocks laid in running bond, their joints in
 * faint ink, filling the screen behind the page. Flat lines from an SVG pattern.
 */
function Wall() {
  // useId's punctuation doesn't survive a url(#…) reference.
  const id = useId().replace(/[^\w-]/g, "");
  return (
    <svg aria-hidden="true" className="pointer-events-none fixed inset-0 size-full">
      <defs>
        <pattern id={id} width="96" height="48" patternUnits="userSpaceOnUse">
          <path d="M0 0.75H96M0 24.75H96M0.75 0V24M48.75 24V48" fill="none" strokeWidth={1.5} className="stroke-ink/8" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
