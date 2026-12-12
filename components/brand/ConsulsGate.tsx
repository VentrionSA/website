import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";

/**
 * The consul's gate: the ornament for the band of the page's own ivory that the hero carries below the
 * regions and above About us (below 1024px, where that band exists).
 *
 * Before a consul was a diplomat he was a merchant community's own man in a foreign port, and the whole
 * of his authority stood on one public act: he hung his mark over his door, so that a stranger of his
 * nation knew which door would open for him. Everything else — the vouching, the witnessing, the
 * register — happened behind it, privately. So this band, which is literally the passage between the
 * photograph and the first section, is drawn as that doorway: a gate standing open, the Ventrion star
 * set in its keystone as the mark over the door, and the mason's setting-out left visible beneath it.
 *
 * TWO THINGS IT MEANS. The keystone is the one stone that carries nothing by itself; it is cut last,
 * dropped in last, and from then on it holds everything, because each side leans on it. That is the
 * office exactly. And the arch is TWO-CENTRED: it is struck not from the middle but from two centres
 * either side of it, marked here in Ventrion Red, with the span between them the only emphasised
 * measure in the drawing. Neither party is at the middle; the crown belongs to both.
 *
 * COMPOSED FOR THE GLASS, in three registers, because the reader meets it in three states. At landing
 * most of the band lies under Safari's translucent bar: the crown clears even a fully expanded one (the
 * keystone stands 15px down a 192px band, its star centred at 35), so what shows is the sign over the
 * door with the rest of the gate dissolving into frost — a lit mark at the end of a misted street. As
 * the bar retracts to its resting height the arch itself resolves: the orders, the voussoirs, the
 * imposts. In the open the private register arrives — the springing line, the two red centres, the
 * setting-out ticks and the compass's overrun past the mark. The public face, then the working behind
 * it, and the browser's own chrome does the reveal with no script involved. Mass is what survives a
 * blur, so the mass is in the archivolt's two orders and the piers; the hairlines are what reward the
 * open state. Neither state is left with nothing to look at.
 *
 * NOTHING MOVES. This is the page where a scrubbed parallax and a Ken Burns loop were both built and
 * taken out for reading as stutter, and an arch that stirs is an arch about to fall. There is no
 * animation here at all, so there is nothing for prefers-reduced-motion to switch off.
 *
 * One accent only: the two centre marks, in Ventrion Red. Everything else is Ventrion Green on the page
 * ivory, nowhere stronger than the keystone's own star. Decorative throughout — aria-hidden, no text,
 * nothing focusable, no pointer target.
 */

/* The drawing's own units; at a 192px band one unit is one pixel. */
const VB_W = 300;
const VB_H = 192;
const MID = VB_W / 2;
/** The springing line: where the arch leaves the imposts and the two centres sit. */
const SPRING = 146;
/** The extrados at the crown, measured from the top of the band. */
const CROWN = 25;
/** The archivolt's depth, in two orders. */
const DEPTH = 24;
/** How far each of the two centres stands from the middle. This, and only this, makes the arch pointed. */
const OFFSET = 20;
/** Voussoirs each side of the keystone. */
const STONES = 6;
/** Half the keystone's angle at its centre. */
const KEY = (9 * Math.PI) / 180;

const RISE = SPRING - CROWN;
/** The left half is struck from the RIGHT centre, which is what a two-centred arch means. */
const CENTRE = MID + OFFSET;
const R_OUT = Math.hypot(RISE, OFFSET);
const R_IN = R_OUT - DEPTH;
const HALF_OUT = R_OUT - OFFSET;
const HALF_IN = R_IN - OFFSET;
/** Angles at that centre: the springing is due west; the crown is where the two arcs meet on the middle. */
const A_SPRING = Math.PI;
const A_CROWN = Math.atan2(-RISE, -OFFSET) + 2 * Math.PI;
const A_KEY = A_CROWN - KEY;
const A_STEP = (A_KEY - A_SPRING) / STONES;

const f = (n: number) => Number(n.toFixed(2));
/** A point on the left arc's family of circles, struck from the right centre. */
const at = (r: number, a: number): [number, number] => [f(CENTRE + r * Math.cos(a)), f(SPRING + r * Math.sin(a))];
/** One arc of that family, running up from the springing towards the crown. */
const arc = (r: number, a1: number, a2: number) => {
  const [x1, y1] = at(r, a1);
  const [x2, y2] = at(r, a2);
  return `M ${x1} ${y1} A ${f(r)} ${f(r)} 0 0 1 ${x2} ${y2}`;
};
/** The band between two of them: a course of the archivolt. */
const course = (r1: number, r2: number, a1: number, a2: number) => {
  const [x1, y1] = at(r1, a1);
  const [x2, y2] = at(r1, a2);
  const [x3, y3] = at(r2, a2);
  const [x4, y4] = at(r2, a1);
  return `M ${x1} ${y1} A ${f(r1)} ${f(r1)} 0 0 1 ${x2} ${y2} L ${x3} ${y3} A ${f(r2)} ${f(r2)} 0 0 0 ${x4} ${y4} Z`;
};
/** The joints between the stones, and the setting-out ticks struck beyond the hood. */
const JOINTS = Array.from({ length: STONES - 1 }, (_, n) => A_SPRING + (n + 1) * A_STEP);
const TICKS = Array.from({ length: STONES + 1 }, (_, n) => A_SPRING + n * A_STEP);
/**
 * The keystone is cut long, as it is in the work: it drops 5 below the intrados into the opening and
 * rises 10 through the hood mould, so the one stone that is dropped in last is the one that shows.
 * Each of its faces is two arcs, one struck from each centre, so the crown keeps its point.
 */
const KEY_IN = R_IN - 5;
const KEY_OUT = R_OUT + 10;
const KEY_RISE_IN = Math.sqrt(KEY_IN * KEY_IN - OFFSET * OFFSET);
const KEY_RISE_OUT = Math.sqrt(KEY_OUT * KEY_OUT - OFFSET * OFFSET);
const [KX_IN, KY_IN] = at(KEY_IN, A_KEY);
const [KX_OUT, KY_OUT] = at(KEY_OUT, A_KEY);
const KEYSTONE = `M ${KX_IN} ${KY_IN} A ${f(KEY_IN)} ${f(KEY_IN)} 0 0 1 ${MID} ${f(SPRING - KEY_RISE_IN)} A ${f(KEY_IN)} ${f(KEY_IN)} 0 0 1 ${f(VB_W - KX_IN)} ${KY_IN} L ${f(VB_W - KX_OUT)} ${KY_OUT} A ${f(KEY_OUT)} ${f(KEY_OUT)} 0 0 0 ${MID} ${f(SPRING - KEY_RISE_OUT)} A ${f(KEY_OUT)} ${f(KEY_OUT)} 0 0 0 ${KX_OUT} ${KY_OUT} Z`;
/** The mark set in it: the star as the house draws it everywhere else, at a size that lets it be read. */
const STAR = 26;
const STAR_H = (STAR * 767) / 759;
const STAR_Y = (SPRING - KEY_RISE_IN + SPRING - KEY_RISE_OUT) / 2;

export function ConsulsGate({ className = "", id = "consuls-gate" }: { className?: string; /** unique on the page: it names the drawing's own gradient and mask */ id?: string }) {
  // One half of the gate, struck from the right centre; the other is this one turned over.
  const half = (
    <>
      {/* the hood mould, and its return at the springing */}
      <path d={course(R_OUT + 3.4, R_OUT + 8.6, A_SPRING, A_KEY)} fill="currentColor" fillOpacity={0.055} stroke="currentColor" strokeOpacity={0.26} strokeWidth={0.65} />
      <line x1={f(MID - HALF_OUT - 8.6)} y1={f(SPRING - 0.3)} x2={f(MID - HALF_OUT - 3.4)} y2={f(SPRING - 0.3)} stroke="currentColor" strokeOpacity={0.26} strokeWidth={0.65} />
      {/* the archivolt in two orders: the inner one deeper, so the arch has a profile and not just a width */}
      <path d={course(R_IN, R_IN + 8, A_SPRING, A_KEY)} fill="currentColor" fillOpacity={0.175} />
      <path d={course(R_IN + 9.5, R_OUT, A_SPRING, A_KEY)} fill="currentColor" fillOpacity={0.085} />
      <path d={arc(R_IN + 8, A_SPRING, A_KEY)} fill="none" stroke="currentColor" strokeOpacity={0.3} strokeWidth={0.7} />
      <path d={arc(R_IN + 9.5, A_SPRING, A_KEY)} fill="none" stroke="currentColor" strokeOpacity={0.2} strokeWidth={0.55} />
      {/* the joints between the voussoirs, radial to the centre, as they are cut */}
      {JOINTS.map((a) => {
        const [x1, y1] = at(R_IN, a);
        const [x2, y2] = at(R_OUT, a);
        return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeOpacity={0.26} strokeWidth={0.7} />;
      })}
      <path d={arc(R_IN, A_SPRING, A_KEY)} fill="none" stroke="currentColor" strokeOpacity={0.46} strokeWidth={0.9} />
      <path d={arc(R_OUT, A_SPRING, A_KEY)} fill="none" stroke="currentColor" strokeOpacity={0.46} strokeWidth={0.9} />
      {/* the setting-out: each joint struck on past the hood, where the mason's line ran */}
      {TICKS.map((a) => {
        const [x1, y1] = at(R_OUT + 10.5, a);
        const [x2, y2] = at(R_OUT + 15, a);
        return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeOpacity={0.16} strokeWidth={0.5} />;
      })}
      {/* the impost, and the pier beneath it fading into the page rather than meeting an edge */}
      <rect x={f(MID - HALF_OUT - 3.5)} y={SPRING} width={f(DEPTH + 7)} height={5.5} fill="currentColor" fillOpacity={0.15} stroke="currentColor" strokeOpacity={0.46} strokeWidth={0.8} />
      <g mask={`url(#${id}-pier)`}>
        <rect x={f(MID - HALF_OUT)} y={f(SPRING + 5.5)} width={f(DEPTH)} height={f(VB_H - SPRING - 5.5)} fill="currentColor" fillOpacity={0.17} />
        <line x1={f(MID - HALF_OUT)} y1={f(SPRING + 5.5)} x2={f(MID - HALF_OUT)} y2={VB_H} stroke="currentColor" strokeOpacity={0.46} strokeWidth={0.9} />
        <line x1={f(MID - HALF_IN)} y1={f(SPRING + 5.5)} x2={f(MID - HALF_IN)} y2={VB_H} stroke="currentColor" strokeOpacity={0.46} strokeWidth={0.9} />
      </g>
    </>
  );
  // The compass run past the mark, below the springing: the stroke a mason makes and does not rub out.
  const overrun = (
    <>
      <path d={arc(R_IN, A_SPRING - 0.19, A_SPRING)} fill="none" stroke="currentColor" strokeOpacity={0.13} strokeWidth={0.5} />
      <path d={arc(R_OUT, A_SPRING - 0.19, A_SPRING)} fill="none" stroke="currentColor" strokeOpacity={0.13} strokeWidth={0.5} />
    </>
  );
  const turned = `translate(${VB_W} 0) scale(-1 1)`;
  return (
    <div aria-hidden="true" className={`pointer-events-none relative h-full w-full overflow-hidden text-mark ${className}`}>
      {/* the page taking a little more light where the gate stands: what a blur has to catch hold of */}
      <span className="absolute inset-0 bg-[radial-gradient(38%_120%_at_50%_56%,rgba(18,58,47,0.05),rgba(18,58,47,0.02)_48%,transparent_76%)]" />
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full" focusable="false">
        <defs>
          <linearGradient id={`${id}-foot`} x1="0" y1={SPRING} x2="0" y2={VB_H} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.4" stopColor="#fff" />
            <stop offset="1" stopColor="#000" />
          </linearGradient>
          <mask id={`${id}-pier`}>
            <rect width={VB_W} height={VB_H} fill={`url(#${id}-foot)`} />
          </mask>
        </defs>
        <g>{half}</g>
        <g transform={turned}>{half}</g>
        {/* the springing line, with the span between the two centres the one measure that is emphasised */}
        <line x1={f(MID - HALF_OUT - 6)} y1={SPRING} x2={f(MID + HALF_OUT + 6)} y2={SPRING} stroke="currentColor" strokeOpacity={0.13} strokeWidth={0.55} />
        <line x1={f(MID - OFFSET)} y1={SPRING} x2={f(MID + OFFSET)} y2={SPRING} stroke="currentColor" strokeOpacity={0.3} strokeWidth={0.7} />
        <g>{overrun}</g>
        <g transform={turned}>{overrun}</g>
        {/* the two centres the arch is struck from: the only colour in the piece */}
        <g className="text-burgundy" fill="none" stroke="currentColor" strokeOpacity={0.88}>
          {[MID - OFFSET, MID + OFFSET].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy={SPRING} r={2.5} strokeWidth={0.9} />
              <line x1={f(cx - 4.5)} y1={SPRING} x2={f(cx + 4.5)} y2={SPRING} strokeWidth={1} />
              <line x1={cx} y1={f(SPRING - 4.5)} x2={cx} y2={f(SPRING + 4.5)} strokeWidth={1} />
            </g>
          ))}
        </g>
        {/* the keystone, reserved in the page's own ivory, and the house's mark set in it */}
        <g className="text-ink">
          <path d={KEYSTONE} fill="currentColor" />
        </g>
        <path d={KEYSTONE} fill="none" stroke="currentColor" strokeOpacity={0.52} strokeWidth={0.95} />
        <svg x={f(MID - STAR / 2)} y={f(STAR_Y - STAR_H / 2)} width={f(STAR)} height={f(STAR_H)} viewBox={MARK_VIEWBOX} overflow="visible">
          <path d={MARK_PATH} fillRule="evenodd" fill="currentColor" fillOpacity={0.72} />
        </svg>
      </svg>
    </div>
  );
}
