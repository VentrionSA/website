import { LogoMark } from "@/components/brand/Logo";

/**
 * A placeholder for the vision's diagram (to be designed): the highway from a principal, through
 * Ventrion, to a trusted counterparty and on to the destination, a completed trade.
 */
const STOPS = ["Principal", "Ventrion", "Trusted counterparty", "Completed trade"];

export function VisionRoute() {
  return (
    <div className="mt-8 max-w-[34rem]" aria-label="From principal, through Ventrion, to a trusted counterparty and a completed trade">
      <div className="relative flex items-center justify-between">
        <span aria-hidden="true" className="absolute inset-x-2 top-1/2 h-px -translate-y-1/2 bg-[linear-gradient(90deg,var(--color-mark),var(--color-burgundy))] opacity-60" />
        {STOPS.map((stop, i) => (
          <span key={stop} className="relative flex h-9 w-9 items-center justify-center rounded-full border border-mark/30 bg-ink">
            {i === 1 ? <LogoMark className="h-5 w-auto text-burgundy" /> : <span className={`h-2 w-2 rounded-full ${i === STOPS.length - 1 ? "bg-burgundy" : "bg-mark/70"}`} />}
          </span>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2 font-text text-[11px] uppercase leading-tight tracking-[0.14em] text-mist">
        {STOPS.map((stop, i) => (
          <span key={stop} className={i === 0 ? "text-left" : i === STOPS.length - 1 ? "text-right" : "text-center"}>
            {stop}
          </span>
        ))}
      </div>
    </div>
  );
}
