"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { DEAL_STAGES, isCompleted, needsAction, tradeSummary, type ClientRecord, type DealStage, type PipelineEntry } from "@/lib/client-portal";
import { LogoMark } from "@/components/brand/Logo";
import { CroppedCorners, EdgePeek, EmblemPattern, SealRing, SignatureSeam } from "@/components/brand/Emblem";
import { getLenis } from "@/lib/scroll";
import { TradeCard, type StaffTools } from "./TradeCard";
import { OrgMark, Place } from "./ui";

/**
 * A client's dashboard. First, who they are: their logo in Ventrion's seal, their name, the line
 * Ventrion writes to them (over the emblem, as a watermark), and how their trades stand: the
 * three counts, then the band of stages. In the client portal on a phone these fill the first
 * screen, the band of stages along its foot (`fill`). Every count is a filter: a tap shows only
 * those trades and brings them into view; a second tap, or "Show all", shows every trade again.
 * Below, a signature seam leads down to the counterparties, each trade on its own card.
 *
 * The Staff Portal shows the same dashboard for each client, with its own tools on every trade
 * (`staffFor`). `inset` says how far the bands reach to meet the edges of the box around it.
 */

type Filter = { kind: "stage"; stage: DealStage } | { kind: "open" | "action" | "done" };

const INSETS = {
  portal: { bleed: "-mx-6 sm:-mx-8", pad: "px-6 sm:px-8" },
  staff: { bleed: "-mx-4 sm:-mx-6", pad: "px-4 sm:px-6" },
} as const;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function shows(filter: Filter | null, entry: PipelineEntry) {
  if (!filter) return true;
  if (filter.kind === "stage") return entry.stage === filter.stage;
  if (filter.kind === "done") return isCompleted(entry);
  if (filter.kind === "action") return needsAction(entry);
  return !isCompleted(entry);
}

const nameOf = (filter: Filter) => (filter.kind === "stage" ? filter.stage : filter.kind === "open" ? "In progress" : filter.kind === "action" ? "Action needed" : "Completed");

const same = (a: Filter | null, b: Filter) => a !== null && a.kind === b.kind && (a.kind !== "stage" || (b.kind === "stage" && a.stage === b.stage));

function emptyLine(filter: Filter) {
  if (filter.kind === "stage") return `No trades at ${filter.stage === "Prospective" ? "the prospective stage" : filter.stage} yet.`;
  return filter.kind === "open" ? "No trades in progress just now." : filter.kind === "action" ? "Nothing needs your action." : "No completed trades yet.";
}

/** Brings the list into view: inside the client portal's panel, or on the Staff Portal's page (clear of its bar). */
function bringIntoView(el: HTMLElement) {
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const panel = el.closest<HTMLElement>("[data-portal-scroll]");
  if (panel && panel.scrollHeight > panel.clientHeight) {
    const top = panel.scrollTop + el.getBoundingClientRect().top - panel.getBoundingClientRect().top - 8;
    panel.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
    return;
  }
  const top = window.scrollY + el.getBoundingClientRect().top - 80;
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(top, { immediate: !smooth });
  else window.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
}

export function Dashboard({
  record,
  fingerprint,
  greeting,
  clientKey,
  staffFor,
  fill = false,
  inset = "staff",
}: {
  record: ClientRecord;
  fingerprint?: string;
  greeting?: string;
  clientKey?: string;
  staffFor?: (ref: string) => StaffTools;
  fill?: boolean;
  inset?: keyof typeof INSETS;
}) {
  const pipeline = record.pipeline ?? [];
  const name = record.name ?? "Your dashboard";
  const summary = tradeSummary(pipeline);
  const firstStage = Math.min(...pipeline.map((p) => DEAL_STAGES.indexOf(p.stage)), DEAL_STAGES.indexOf("LOI"));
  const shown = DEAL_STAGES.slice(Math.max(0, firstStage)).map((stage) => ({ stage, count: pipeline.filter((p) => p.stage === stage).length }));
  const quote = record.quote ?? `Every trade we facilitate for ${record.name ?? "you"} is handled as though it were our own.`;
  const { bleed, pad } = INSETS[inset];
  const patternId = `stages-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const intro = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter | null>(null);
  const visible = pipeline.filter((entry) => shows(filter, entry));

  const choose = (next: Filter) => {
    if (same(filter, next)) {
      setFilter(null);
      return;
    }
    setFilter(next);
    window.requestAnimationFrame(() => list.current && bringIntoView(list.current));
  };

  // On a phone, the first screen ends with the band of stages along its foot.
  useEffect(() => {
    const el = intro.current;
    const panel = el?.closest<HTMLElement>("[data-portal-scroll]");
    if (!fill || !el || !panel) return;
    const wide = window.matchMedia("(min-width: 768px) and (min-height: 600px)");
    const fit = () => {
      if (wide.matches) {
        el.style.minHeight = "";
        return;
      }
      const top = el.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop;
      el.style.minHeight = `${Math.max(0, Math.floor(panel.clientHeight - top))}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(panel);
    wide.addEventListener("change", fit);
    return () => {
      observer.disconnect();
      wide.removeEventListener("change", fit);
    };
  }, [fill]);

  const counts = [
    { filter: { kind: "open" } as Filter, label: "In progress", n: summary.inProgress, alert: false },
    { filter: { kind: "action" } as Filter, label: "Action needed", n: summary.actionNeeded, alert: summary.actionNeeded > 0 },
    { filter: { kind: "done" } as Filter, label: "Completed", n: summary.completed, alert: false },
  ];

  return (
    <div>
      <div ref={intro} className="flex flex-col">
        {/* who they are, and how it all stands */}
        <div className="flex flex-1 flex-col items-center justify-center pb-6 text-center">
          <SealRing className="h-[6.5rem] w-[6.5rem] text-pfg/30">
            <OrgMark name={name} logo={record.logo} size={80} />
          </SealRing>
          {greeting ? <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.24em] text-pmint">{greeting}</p> : null}
          <h2 className={`${greeting ? "mt-2" : "mt-6"} text-balance font-sans text-[1.85rem] font-semibold leading-[1.06] text-pfg sm:text-[2.15rem]`}>{name}</h2>
          {record.country ? <Place code={record.country} city={record.city} className="mt-2 text-[13.5px] text-pfg/70" /> : null}

          {/* what Ventrion thinks of them, over the emblem as a watermark */}
          <motion.figure
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative isolate mt-5 w-full max-w-[30rem] px-2"
          >
            <LogoMark className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[11.5rem] w-auto -translate-x-1/2 -translate-y-1/2 text-pfg/[0.06]" />
            <span aria-hidden="true" className="mx-auto block h-px w-10 bg-burgundy" />
            <blockquote className="mt-4 text-balance font-text text-[1.12rem] italic leading-snug text-pfg/90 sm:text-[1.22rem]">&ldquo;{quote}&rdquo;</blockquote>
            <figcaption className="mt-3 flex items-center justify-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.22em] text-pfg/50">
              <LogoMark className="h-3.5 w-auto text-pfg/60" /> Ventrion
            </figcaption>
          </motion.figure>

          <div className="mt-6 flex justify-center gap-7 sm:gap-9" role="group" aria-label="Your trades. Choose one to show only those.">
            {counts.map((c) => {
              const on = same(filter, c.filter);
              return (
                <button
                  key={c.label}
                  type="button"
                  aria-pressed={on}
                  aria-label={`${plural(c.n, "trade", "trades")} ${c.label.toLowerCase()}. ${on ? "Showing only these; press to show every trade." : "Show only these."}`}
                  onClick={() => choose(c.filter)}
                  className="group flex flex-col items-center gap-1.5"
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full border font-sans text-[1.15rem] font-semibold transition-colors duration-300 [font-variant-numeric:lining-nums] ${
                      on
                        ? c.alert
                          ? "border-pred bg-pred text-pbg"
                          : "border-pfg bg-pfg text-pbg"
                        : c.alert
                          ? "border-pred/50 text-pred group-hover:border-pred"
                          : `border-pfg/25 group-hover:border-pfg/60 ${c.n ? "text-pfg" : "text-pfg/45"}`
                    }`}
                  >
                    {c.n}
                  </span>
                  <span className={`font-mono text-[9px] uppercase tracking-[0.14em] ${c.alert ? "text-pred" : "text-pfg/60"} ${on ? "underline decoration-1 underline-offset-4" : ""}`}>{c.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* the band of stages, edge to edge: each count shows its trades */}
        <div className={`relative isolate overflow-hidden border-y border-paper/10 bg-[#123b30] text-paper ${bleed}`} role="group" aria-label="Trades at each stage. Choose one to show only those.">
          <EmblemPattern id={patternId} size={64} className="text-paper/[0.07]" />
          <div className="grid divide-x divide-paper/10" style={{ gridTemplateColumns: `repeat(${shown.length}, minmax(0, 1fr))` }}>
            {shown.map(({ stage, count }) => {
              const on = filter?.kind === "stage" && filter.stage === stage;
              return (
                <button
                  key={stage}
                  type="button"
                  aria-pressed={on}
                  aria-label={`${stage}: ${plural(count, "trade", "trades")}. ${on ? "Showing only these; press to show every trade." : "Show only these."}`}
                  onClick={() => choose({ kind: "stage", stage })}
                  className={`relative min-w-0 px-0.5 pb-3.5 pt-4 text-center transition-colors duration-300 hover:bg-paper/[0.07] ${on ? "bg-paper/[0.11]" : ""}`}
                >
                  {on ? <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-burgundy" /> : null}
                  <span className={`block font-sans text-[1.55rem] font-semibold leading-none [font-variant-numeric:lining-nums] ${count ? "text-paper" : "text-paper/40"}`}>{count}</span>
                  <span className={`mt-1.5 block truncate font-mono text-[8.5px] tracking-[0.1em] sm:text-[9.5px] sm:tracking-[0.14em] ${count ? "text-paper/80" : "text-paper/40"}`}>{stage === "Prospective" ? "Prosp." : stage}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* down to the counterparties */}
      <SignatureSeam current compact className="mt-8 text-pfg/70" />

      <div ref={list} className={`relative mt-5 overflow-hidden py-3 text-center ${bleed} ${pad}`}>
        <EdgePeek className="w-[5.5rem] text-pfg/20" />
        <EdgePeek side="right" className="w-[5.5rem] text-pfg/20" />
        <h3 className="font-sans text-[1.45rem] font-semibold leading-none text-pfg sm:text-[1.6rem]">Counterparties</h3>
        <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.2em] text-pfg/50">{plural(pipeline.length, "trade", "trades")}</p>
      </div>

      {filter ? (
        <div className="mt-4 flex items-center justify-between gap-3 border border-pfg/12 bg-pcard px-4 py-2.5" role="status">
          <p className="min-w-0 font-mono text-[10px] uppercase tracking-[0.16em] text-pfg/60">
            Showing <span className="text-pfg">{nameOf(filter)}</span> · {visible.length} of {pipeline.length}
          </p>
          <button type="button" onClick={() => setFilter(null)} className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-pfg/75 transition-colors hover:text-pfg">
            Show all <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <ul className="mt-4 space-y-3">
        {pipeline.map((entry, i) => (
          <TradeCard
            key={`${entry.ref ?? entry.counterparty}-${i}`}
            entry={entry}
            fingerprint={fingerprint}
            clientKey={clientKey}
            staff={staffFor?.(entry.ref ?? "")}
            hidden={!shows(filter, entry)}
          />
        ))}
      </ul>

      {filter && !visible.length ? (
        <div className="relative isolate overflow-hidden border border-pfg/12 bg-pcard px-6 py-14 text-center">
          <CroppedCorners variant="less" size="w-28" className="text-pfg/20" />
          <span aria-hidden="true" className="mx-auto block h-px w-10 bg-burgundy" />
          <p className="mt-5 font-text text-[1.15rem] italic text-pfg/80">{emptyLine(filter)}</p>
          <button type="button" onClick={() => setFilter(null)} className="mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-pfg/65 underline decoration-pfg/30 underline-offset-4 transition-colors hover:text-pfg">
            Show every trade
          </button>
        </div>
      ) : null}
    </div>
  );
}
