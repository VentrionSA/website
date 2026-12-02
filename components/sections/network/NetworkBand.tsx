import { Reveal } from "@/components/ui/Reveal";

/**
 * The green band of "Our reach": "One meeting with Ventrion. The entire network, unlocked.", over a deep green
 * with a wireframe globe on the right, routes running out from one point across it, and
 * light travelling along them, as on the globe above.
 */

const R = 230;
/** Parallels and meridians of the wireframe, as ellipses (rx, ry). */
const PARALLELS = [-60, -30, 0, 30, 60].map((lat) => {
  const phi = (lat * Math.PI) / 180;
  return { cy: -Math.sin(phi) * R, rx: Math.cos(phi) * R, ry: Math.cos(phi) * R * 0.22 };
});
const MERIDIANS = [15, 45, 75].map((lon) => Math.sin((lon * Math.PI) / 180) * R);
/** Routes from the home point, as quadratic arcs to points on the sphere. */
const HOME = { x: -46, y: 24 };
const ROUTES = [
  { x: 120, y: -150 },
  { x: 190, y: -40 },
  { x: 150, y: 110 },
  { x: -150, y: -120 },
  { x: -190, y: 60 },
  { x: 40, y: 190 },
].map((p, i) => {
  const mx = (HOME.x + p.x) / 2;
  const my = (HOME.y + p.y) / 2 - 60;
  return { d: `M${HOME.x},${HOME.y} Q${mx},${my} ${p.x},${p.y}`, end: p, delay: -(i * 0.9).toFixed(1) };
});

export function NetworkBand() {
  return (
    <div className="relative isolate overflow-hidden bg-ivory text-paper">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(110deg,#0a241d_0%,#103429_44%,#174536_74%,#1d5141_100%)]" />
      <div aria-hidden="true" className="band-glow absolute -right-[6%] top-1/2 -z-10 h-[190%] w-[62%] -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(159,211,189,0.2),rgba(246,220,176,0.06)_55%,transparent)]" />

      {/* the wireframe globe and its routes */}
      <svg
        aria-hidden="true"
        viewBox="-260 -260 520 520"
        className="absolute right-[-22rem] top-[82%] -z-10 h-[40rem] w-[40rem] -translate-y-1/2 opacity-80 lg:right-[3%] lg:top-1/2 lg:opacity-100"
      >
        <g fill="none" stroke="#f4f0e6" strokeWidth={0.8}>
          <circle r={R} strokeOpacity={0.2} />
          {PARALLELS.map((p) => (
            <ellipse key={p.cy} cy={p.cy} rx={p.rx} ry={p.ry} strokeOpacity={0.09} />
          ))}
          {MERIDIANS.map((rx) => (
            <ellipse key={rx} rx={rx} ry={R} strokeOpacity={0.09} />
          ))}
          <line x1={0} y1={-R} x2={0} y2={R} strokeOpacity={0.09} />
        </g>
        <g fill="none" strokeLinecap="round">
          {ROUTES.map((r) => (
            <g key={r.d}>
              <path d={r.d} stroke="#f6dcb0" strokeOpacity={0.28} strokeWidth={1} />
              <path d={r.d} pathLength={1} stroke="#f6dcb0" strokeWidth={1.6} className="band-route" style={{ animationDelay: `${r.delay}s` }} />
            </g>
          ))}
        </g>
        {ROUTES.map((r) => (
          <circle key={`e${r.d}`} cx={r.end.x} cy={r.end.y} r={3} fill="#f4f0e6" fillOpacity={0.7} />
        ))}
        <circle cx={HOME.x} cy={HOME.y} r={14} fill="none" stroke="#f6dcb0" strokeOpacity={0.5} strokeWidth={0.8} className="band-ring" />
        <circle cx={HOME.x} cy={HOME.y} r={4} fill="#f6dcb0" />
      </svg>

      <Reveal className="shell flex flex-col gap-5 py-[clamp(3rem,6vw,4.75rem)] lg:flex-row lg:items-center lg:gap-12">
        <p className="shrink-0 font-text text-[12px] font-medium uppercase tracking-[0.2em] text-[#f6dcb0] sm:text-[13px]">Wherever you are in it</p>
        <span aria-hidden="true" className="h-px w-12 shrink-0 bg-burgundy lg:h-16 lg:w-px" />
        <p className="max-w-[20ch] text-balance font-serif text-[clamp(2.1rem,3.9vw,3.6rem)] font-medium leading-[1.04] text-paper">
          One meeting with Ventrion. <em className="text-[#f6dcb0]">The entire network, unlocked.</em>
        </p>
      </Reveal>
    </div>
  );
}
