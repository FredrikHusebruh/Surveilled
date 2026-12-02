import { RESISTANCE_FLYER } from "../game/copy.ts";
import { HintIcon } from "./HintIcon.tsx";

/** The tear-off tabs at the flyer's foot; recruits have already taken these ones. */
const TABS = 4;
const TAKEN = new Set([1]);

/**
 * The resistance's recruiting flyer, pasted over the crest's corner on the Ministry's poster (`Poster`):
 * a typed sheet in ink only (red is the Party's), "Wanted" in stencil beside the camera struck through,
 * a call to join, and a fringe of tear-off tabs, some already taken. Taped on askew with one strip.
 * Sized in the poster's `cqi`, so it scales with it.
 */
/** `className` places it: it is positioned by its parent (absolute), never in the flow. */
export function ResistanceFlyer({ className }: { className: string }) {
  return (
    <div className={`w-[29cqi] -rotate-[4deg] text-center text-ink ${className}`}>
      <div className="grid justify-items-center border border-ink/50 bg-paper px-[1.6cqi] pt-[2cqi] pb-[1.6cqi]">
        <p className="flex items-center gap-[1cqi] font-stencil text-[6.2cqi] leading-[0.9] font-black uppercase">
          <HintIcon kind="safe" className="size-[5cqi]" />
          {RESISTANCE_FLYER.heading}
        </p>
        <p className="grid pt-[1.2cqi] text-[2.5cqi] leading-[1.2] font-bold tracking-[0.04em] uppercase">
          {RESISTANCE_FLYER.lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
        <p className="pt-[1.2cqi] text-[2.1cqi] leading-[1.25] tracking-[0.02em]">{RESISTANCE_FLYER.call}</p>
      </div>
      {/* The tear-off fringe, cut along dashed lines; the taken tabs leave gaps. */}
      <div aria-hidden="true" className="flex">
        {Array.from({ length: TABS }, (_, i) => (
          <span
            key={i}
            className={`relative h-[10cqi] min-w-0 flex-1 border border-t-0 border-dashed border-ink/50 bg-paper not-first:-ml-px ${TAKEN.has(i) ? "invisible" : ""}`}
          >
            {/* Out of the flow, so the number turned on its side never widens its tab. */}
            <span className="absolute top-1/2 left-1/2 -translate-1/2 rotate-90 text-[1.8cqi] leading-none whitespace-nowrap">
              {RESISTANCE_FLYER.tab}
            </span>
          </span>
        ))}
      </div>
      {/* One strip of tape across the top. */}
      <div
        aria-hidden="true"
        className="absolute -top-[2cqi] left-1/2 h-[4cqi] w-[13cqi] -translate-x-1/2 -rotate-[4deg] border border-ink/10 bg-cleared/80"
      />
    </div>
  );
}
