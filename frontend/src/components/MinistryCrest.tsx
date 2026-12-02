import { useId } from "react";

type Props = {
  className?: string;
  /** Sprayed over by the resistance: a black X across the camera (`Defacement`). */
  defaced?: boolean;
};

/**
 * The Ministry of Truth's state crest, on its poster and the link card: a sunburst of `--slate`
 * rays, a laurel round a Party red shield holding the camera, a star over it and a red banner
 * lettered "Ministry of Truth" under it. Flat fills in the game's own colours, cold and official
 * like a regime's insignia. Decorative: the poster names the Ministry in words too. On the poster
 * the resistance has sprayed over it; the link card shows it clean.
 */
export function MinistryCrest({ className, defaced = false }: Props) {
  return (
    <svg viewBox="0 0 240 212" aria-hidden="true" className={className}>
      <path d={RAYS} className="fill-slate" />
      <Laurel />
      <g transform="translate(240 0) scale(-1 1)">
        <Laurel />
      </g>
      <path d="M80 58H160V114L120 152L80 114Z" strokeWidth={4} className="fill-party stroke-paper" />
      <path d="M87 65H153V111L120 142L87 111Z" fill="none" strokeWidth={1.5} className="stroke-ink" />
      {/*
       * A solid CCTV camera in the shield, staring down at the viewer: hood, body, back cap and an
       * ink lens, two cooling ribs and a red recording light; then its arm and bolted wall plate.
       */}
      <g transform="translate(115 104) scale(0.8)">
        <g transform="rotate(-26)">
          <path d="M-31 -12H24V10L-31 12ZM-40 -17H26V-12H-33ZM24 -9H30V7H24Z" className="fill-paper" />
          <path d="M-37 -8H-31V8H-37Z" className="fill-ink" />
          <path d="M12 -8V7M17 -8V7" strokeWidth={2.4} className="stroke-ink" />
          <circle cx="-24" cy="-5" r="2.6" className="fill-party" />
        </g>
        <path d="M2.1 -21.4V-29.4H40V-23.4H8.1V-21.4ZM40 -39.4H47V-9.4H40Z" className="fill-paper" />
        <path d="M42 -35.4h3v3h-3zM42 -15.4h3v3h-3z" className="fill-ink" />
      </g>
      <path d={starPath(120, 34, 17, 6.8)} className="fill-paper" />
      {/* The banner: its two tails behind, folding under its ends, then the face and its lettering. */}
      <path d="M26 172H50V196H26L35 184ZM214 172H190V196H214L205 184Z" className="fill-party" />
      <path d="M50 196 60 203V196ZM190 196 180 203V196Z" className="fill-slate" />
      <path d="M42 165H198V196H42Z" className="fill-party" />
      <path d="M42 168H198M42 193H198" strokeWidth={1} className="stroke-paper" />
      <text
        x="120"
        y="186.5"
        fontSize={17}
        letterSpacing={1.6}
        textAnchor="middle"
        className="fill-paper font-stencil font-black uppercase"
      >
        Ministry of Truth
      </text>
      {defaced && <Defacement />}
    </svg>
  );
}

/**
 * The resistance's spray paint over the camera: a black X with ragged edges, a haze of overspray
 * round it and paint run down from where the can paused. The only round ends in the game besides
 * the coffee ring: paint isn't square. Seeded noise, so it never changes.
 */
function Defacement() {
  // useId's punctuation doesn't survive a url(#…) reference.
  const id = useId().replace(/[^\w-]/g, "");
  const strokes = "M86 70 152 130M152 68 88 132";
  return (
    <g className="stroke-ink" fill="none" strokeLinecap="round">
      <defs>
        {/* Ragged edges: the stroke pushed about by noise. */}
        <filter id={`${id}rough`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves={2} seed={4} />
          <feDisplacementMap in="SourceGraphic" scale={5} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* Overspray: a wide band kept only in scattered specks. */}
        <filter id={`${id}spray`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={11} />
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  12 0 0 0 -6.6" />
          <feComponentTransfer result="specks">
            <feFuncA type="discrete" tableValues="0 1" />
          </feComponentTransfer>
          <feComposite in="SourceGraphic" in2="specks" operator="in" />
        </filter>
      </defs>
      <path d={strokes} strokeWidth={16} filter={`url(#${id}spray)`} />
      <g filter={`url(#${id}rough)`}>
        <path d={strokes} strokeWidth={7} />
        {/* Runs of paint from the lower ends and the crossing. */}
        <path d="M88 131V143M151 129V138M119 101V113M93 74V80" strokeWidth={2.2} />
      </g>
    </g>
  );
}

/** The crest's centre, the middle of the shield. */
const CX = 120;
const CY = 108;

/** 32 thin rays out from behind the shield. */
const RAYS = Array.from({ length: 32 }, (_, i) => {
  const at = (deg: number) => {
    const a = ((i * 360) / 32 + deg) * (Math.PI / 180);
    return `${round(CX + 104 * Math.cos(a))} ${round(CY + 104 * Math.sin(a))}`;
  };
  return `M${CX} ${CY}L${at(-2)}L${at(2)}Z`;
}).join("");

/** The laurel's left branch runs round the shield on this circle, from low on the left to high. */
const LAUREL_R = 80;
const LAUREL_FROM = 122;
const LAUREL_TO = 222;

/** One leaf, pointing up from where it joins the stem: an angular lozenge. */
const LEAF = "M0 0L4 -7L0 -16L-4 -7Z";

/** The left branch of the laurel (mirrored for the right): a stem and eight pairs of leaves. */
function Laurel() {
  const point = (deg: number) => {
    const a = deg * (Math.PI / 180);
    return [round(CX + LAUREL_R * Math.cos(a)), round(CY + LAUREL_R * Math.sin(a))] as const;
  };
  const [x0, y0] = point(LAUREL_FROM);
  const [x1, y1] = point(LAUREL_TO);
  return (
    <g className="fill-paper">
      <path d={`M${x0} ${y0}A${LAUREL_R} ${LAUREL_R} 0 0 1 ${x1} ${y1}`} fill="none" strokeWidth={2.5} className="stroke-paper" />
      {Array.from({ length: 8 }, (_, i) => {
        const deg = LAUREL_FROM + 8 + ((LAUREL_TO - LAUREL_FROM - 8) * i) / 7;
        const [x, y] = point(deg);
        // Each pair leans out from the stem and in towards the shield, pointing up the branch.
        return [-38, 38].map((tilt) => (
          <path key={`${i}:${tilt}`} d={LEAF} transform={`translate(${x} ${y}) rotate(${round(deg + 180 + tilt)})`} />
        ));
      })}
    </g>
  );
}

/** A five-pointed star centred on (x, y), points at radius `outer`, inner corners at `inner`. */
function starPath(x: number, y: number, outer: number, inner: number): string {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = (-90 + 36 * i) * (Math.PI / 180);
    const r = i % 2 === 0 ? outer : inner;
    return `${round(x + r * Math.cos(a))} ${round(y + r * Math.sin(a))}`;
  });
  return `M${points.join("L")}Z`;
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}
