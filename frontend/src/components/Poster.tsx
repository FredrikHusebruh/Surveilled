import { useId } from "react";
import { POSTER } from "../game/copy.ts";
import { MinistryCrest } from "./MinistryCrest.tsx";
import { ResistanceFlyer } from "./ResistanceFlyer.tsx";

type Props = {
  /** Today's day number, or null while the day is loading. */
  dayNumber: number | null;
};

/**
 * The paper's outline with its bottom-right corner torn away and a nick in the left edge, where
 * the poster has been pulled at.
 */
const TORN =
  "[clip-path:polygon(0_0,100%_0,100%_90%,98.4%_91.5%,99.3%_93.6%,97.2%_94.8%,97.8%_97%,95.4%_97.6%,94.6%_100%,0_100%,0_64%,1.4%_63%,0.6%_61.5%,0_61%)]";

/**
 * The Ministry's poster, the game's title page: a black band with the Ministry's crest, the game's
 * name in stencil, a slogan and the day. The Party's own poster, so the crest's red is the Party's
 * (design rule 2). It has hung in a corridor for years: taped up a little askew, folded in four,
 * a corner torn off and its print worn (`PosterWear`), with the resistance's recruiting flyer
 * pasted over the crest's top-left corner, clear of the words (`ResistanceFlyer`). Flat fills on a size container, measured in
 * `cqi` so it scales with the page.
 */
export function Poster({ dayNumber }: Props) {
  return (
    <div className="mx-auto w-full max-w-[max(240px,calc((100dvh-230px)*0.75))] [container-type:inline-size]">
      <div className="relative -rotate-[0.6deg]">
        <div className={`relative grid border-[1.5px] border-ink bg-paper p-[4cqi] ${TORN}`}>
          <div className="grid aspect-[4/3] place-items-center overflow-hidden bg-ink">
            <MinistryCrest defaced className="w-[76cqi]" />
          </div>
          <h1 className="pt-[5cqi] text-center font-stencil text-[19.5cqi] leading-[0.85] font-black text-ink uppercase">
            Surveilled
          </h1>
          <p className="grid pt-[4cqi] text-center text-[4.6cqi] leading-[1.35] font-bold tracking-[0.06em] uppercase">
            {POSTER.slogan.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
          <p className="mt-[5cqi] flex justify-between gap-[2cqi] border-t border-dashed border-ink pt-[2.5cqi] text-[3.6cqi] tracking-[0.08em] whitespace-nowrap uppercase">
            <span className="font-bold">{POSTER.issuer}</span>
            {dayNumber !== null && <span>Day {dayNumber}</span>}
          </p>
          <PosterWear />
        </div>
        {/* Two strips of old tape holding the top corners. */}
        <div aria-hidden="true" className="absolute -top-[2.5cqi] -left-[5cqi] h-[6cqi] w-[20cqi] -rotate-[38deg] bg-paper/60" />
        <div aria-hidden="true" className="absolute -top-[2.5cqi] -right-[5cqi] h-[6cqi] w-[20cqi] rotate-[34deg] bg-paper/60" />
        {/* The resistance has pasted its own flyer over the crest's corner, clear of the words. */}
        <ResistanceFlyer className="absolute top-[1cqi] -left-[2cqi]" />
      </div>
    </div>
  );
}

/**
 * Years on a corridor wall, laid over the poster: the folds it was posted in (a dark crease with a
 * pale ridge beside it), the print worn through to the paper in hard pits, faded in hard-edged
 * patches, and a little grime. Seeded noise, so every poster wears the same way. Never takes input.
 */
function PosterWear() {
  // useId's punctuation doesn't survive a CSS url(#…) reference.
  const id = useId().replace(/[^\w-]/g, "");
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute inset-x-0 top-1/2 h-px bg-ink/15" />
      <div className="absolute inset-x-0 top-[calc(50%+1px)] h-px bg-paper/40" />
      <div className="absolute inset-y-0 left-1/2 w-px bg-ink/15" />
      <div className="absolute inset-y-0 left-[calc(50%+1px)] w-px bg-paper/40" />
      <svg className="absolute inset-0 size-full">
        <defs>
          {/* Pits where the ink has worn off: fine noise, kept only where it peaks. */}
          <filter id={`${id}pits`} x="0" y="0" width="1" height="1">
            <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={2} seed={7} />
            <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  14 0 0 0 -10.3" />
            <feComponentTransfer result="mask">
              <feFuncA type="discrete" tableValues="0 1" />
            </feComponentTransfer>
            <feComposite in="SourceGraphic" in2="mask" operator="in" />
          </filter>
          {/* Patches faded by the sun: coarse noise in two hard steps. */}
          <filter id={`${id}fade`} x="0" y="0" width="1" height="1">
            <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={3} seed={3} />
            <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 -1.3" />
            <feComponentTransfer result="mask">
              <feFuncA type="discrete" tableValues="0 0 0.14 0.24" />
            </feComponentTransfer>
            <feComposite in="SourceGraphic" in2="mask" operator="in" />
          </filter>
          {/* Grime: a sparse scatter of dark specks. */}
          <filter id={`${id}grime`} x="0" y="0" width="1" height="1">
            <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves={1} seed={19} />
            <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  16 0 0 0 -11.4" />
            <feComponentTransfer result="mask">
              <feFuncA type="discrete" tableValues="0 0.35" />
            </feComponentTransfer>
            <feComposite in="SourceGraphic" in2="mask" operator="in" />
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${id}fade)`} className="fill-paper" />
        <rect width="100%" height="100%" filter={`url(#${id}pits)`} className="fill-paper" />
        <rect width="100%" height="100%" filter={`url(#${id}grime)`} className="fill-ink" />
      </svg>
    </div>
  );
}
