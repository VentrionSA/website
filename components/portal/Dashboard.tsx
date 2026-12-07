"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { DEAL_STAGES, isCompleted, needsAction, tradeSummary, type ClientRecord, type DealStage, type PipelineEntry } from "@/lib/client-portal";
import { LogoMark } from "@/components/brand/Logo";
import { BlindEmboss, CroppedCorners, EdgePeek, EmblemOutline, SealRing, SignatureSeam } from "@/components/brand/Emblem";
import { getLenis } from "@/lib/scroll";
import { TradeCard, type StaffTools } from "./TradeCard";
import { OrgMark, Place } from "./ui";

/** How far above the foot of a phone's first screen the band of stages sits, in pixels. */
const LIFT = 48;

/**
 * A client's dashboard. First, who they are: their logo in Ventrion's seal, their name, then the line
 * Ventrion writes to them, then how their trades
 * stand: the three counts, and the band of stages (a star on each division). In the client portal on
 * a phone these fill the first screen, the band along its foot (`fill`; on short screens the head
 * tightens so the band still shows). Every count is a filter: a tap shows only those trades and
 * brings them into view; a second tap, or "Show all", shows every trade again. Below, a signature
 * seam leads down to "Your deals", each trade on its own card, and a blind-embossed emblem
 * closes the list.
 *
 * The Staff Portal shows the same dashboard for each client, with its own tools on every trade
 * (`staffFor`); its search clears a filter that hides the trade it is opening ("portal:show-all").
 * `inset` says how far the bands reach to meet the edges of the box around the dashboard.
 */

type Filter = { kind: "stage"; stage: DealStage } | { kind: "open" | "action" | "done" };

const INSETS = {
  portal: { bleed: "-mx-6 sm:-mx-8", pad: "px-6 sm:px-8" },
  staff: { bleed: "-mx-4 sm:-mx-6", pad: "px-4 sm:px-6" },
} as const;

/** Sent to a trade card (it bubbles up to its dashboard) to show every trade again. */
export const SHOW_ALL_EVENT = "portal:show-all";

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
  if (filter.kind === "stage") return filter.stage === "Prospective" || filter.stage === "Meeting" ? `No trades at the ${filter.stage.toLowerCase()} stage yet.` : `No trades at ${filter.stage} yet.`;
  return filter.kind === "open" ? "No trades in progress just now." : filter.kind === "action" ? "Nothing needs your action." : "No completed trades yet.";
}

/** Brings the list into view: inside the client portal's panel, or on the Staff Portal's page (clear of its bar). */
function bringIntoView(el: HTMLElement) {
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const panel = el.closest<HTMLElement>("[data-portal-scroll]");
  if (panel) {
    if (panel.scrollHeight > panel.clientHeight) {
      const top = panel.scrollTop + el.getBoundingClientRect().top - panel.getBoundingClientRect().top - 8;
      panel.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
    }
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

  const root = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [filter, setFilter] = useState<Filter | null>(null);
  const visible = pipeline.filter((entry) => shows(filter, entry));

  const choose = (next: Filter) => {
    if (same(filter, next)) {
      setFilter(null);
      return;
    }
    setFilter(next);
    window.requestAnimationFrame(() => {
      if (list.current) bringIntoView(list.current);
      heading.current?.focus({ preventScroll: true });
    });
  };

  // The Staff Portal's search, opening a trade a filter hides, asks for every trade again.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const showAll = () => setFilter(null);
    el.addEventListener(SHOW_ALL_EVENT, showAll);
    return () => el.removeEventListener(SHOW_ALL_EVENT, showAll);
  }, []);

  // On a phone, the first screen ends with the band of stages a little above its foot, the deals just showing beneath.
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
      el.style.minHeight = `${Math.max(0, panel.clientHeight - top - LIFT)}px`;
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
    <div ref={root}>
      <p className="sr-only" role="status">
        {filter ? `Showing ${nameOf(filter)}: ${plural(visible.length, "trade", "trades")} of ${pipeline.length}.` : ""}
      </p>

      <div ref={intro} className={`relative isolate flex flex-col overflow-x-clip ${bleed} ${pad}`}>
        {/* who they are, and how it all stands */}
        <div className="relative flex flex-1 flex-col items-center justify-center pb-[clamp(0.75rem,2.8svh,1.5rem)] text-center">

          {greeting ? <p className="mb-[clamp(0.75rem,2.4svh,1.25rem)] font-mono text-[10px] uppercase tracking-[0.24em] text-pmint short-screen:hidden">{greeting}</p> : null}
          <SealRing className="h-[clamp(4.75rem,13.5svh,6.75rem)] w-[clamp(4.75rem,13.5svh,6.75rem)] text-pfg/30 tiny-screen:h-16 tiny-screen:w-16">
            <OrgMark name={name} logo={record.logo} size={80} bare className="!h-full !w-full" />
          </SealRing>
          <h2 className="mt-[clamp(1.05rem,3.4svh,1.6rem)] text-balance font-sans text-[1.85rem] font-semibold leading-[1.06] text-pfg short-screen:text-[1.6rem] sm:text-[2.15rem]">{name}</h2>
          {record.country ? <Place code={record.country} city={record.city} className="mt-2 text-[13.5px] text-pfg/70 short-screen:hidden" /> : null}

          {/* what Ventrion thinks of them */}
          <motion.figure
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mt-[clamp(0.75rem,2.6svh,1.25rem)] w-full max-w-[30rem] px-2"
          >
            <span aria-hidden="true" className="mx-auto block h-px w-10 bg-burgundy portal-dark:h-[1.5px]" />
            <blockquote className="mt-[clamp(0.6rem,2svh,1rem)] text-balance font-text text-[1.12rem] italic leading-snug text-pfg/90 short-screen:text-[1rem] sm:text-[1.22rem]">&ldquo;{quote}&rdquo;</blockquote>
            <figcaption className="mt-2 font-text text-[0.95rem] italic text-pfg/55 short-screen:mt-1 tiny-screen:hidden">&mdash; Ventrion</figcaption>
          </motion.figure>

          <div className="mx-auto mt-[clamp(0.9rem,3svh,1.75rem)] grid w-full max-w-[21rem] grid-cols-3" role="group" aria-label="Your trades. Choose one to show only those.">
            {counts.map((c) => {
              const on = same(filter, c.filter);
              return (
                <button
                  key={c.label}
                  type="button"
                  aria-pressed={on}
                  aria-label={`${plural(c.n, "trade", "trades")} ${c.label.toLowerCase()}. ${on ? "Showing only these; press to show every trade." : "Show only these."}`}
                  onClick={() => choose(c.filter)}
                  className="group flex flex-col items-center gap-1.5 justify-self-center"
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full border font-sans text-[1.15rem] font-semibold transition-colors duration-300 [font-variant-numeric:lining-nums] short-screen:h-10 short-screen:w-10 ${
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
                  <span className={`whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.14em] ${c.alert ? "text-pred" : "text-pfg/60"} ${on ? "underline decoration-1 underline-offset-4" : ""}`}>{c.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* a hairline with a light running down it: there is more below */}
        <div aria-hidden="true" className="mx-auto mb-2 flex flex-col items-center">
          <span className="relative block h-6 w-px overflow-hidden bg-pfg/20 short-screen:h-4">
            <span className="scroll-cue absolute inset-x-0 top-0 h-1/2 bg-pfg/70" />
          </span>
        </div>

        {/* the band of stages, edge to edge, a star on each division: each count shows its trades */}
        <div
          className={`relative isolate overflow-hidden border-y border-paper/10 bg-[#123b30] text-paper portal-dark:border-paper/[0.14] portal-dark:bg-[#174536] ${bleed}`}
          role="group"
          aria-label="Trades at each stage. Choose one to show only those."
        >
          {shown.slice(1).map(({ stage }, i) => (
            <EmblemOutline
              key={stage}
              strokeWidth={0.6}
              className="pointer-events-none absolute top-1/2 w-3.5 -translate-x-1/2 -translate-y-1/2 text-paper/[0.22] sm:w-4"
              style={{ left: `${((i + 1) / shown.length) * 100}%` }}
            />
          ))}
          <div className="grid" style={{ gridTemplateColumns: `repeat(${shown.length}, minmax(0, 1fr))` }}>
            {shown.map(({ stage, count }) => {
              const on = filter?.kind === "stage" && filter.stage === stage;
              return (
                <button
                  key={stage}
                  type="button"
                  aria-pressed={on}
                  aria-label={`${stage}: ${plural(count, "trade", "trades")}. ${on ? "Showing only these; press to show every trade." : "Show only these."}`}
                  onClick={() => choose({ kind: "stage", stage })}
                  className={`relative min-w-0 px-0.5 pb-3.5 pt-4 text-center transition-colors duration-300 hover:bg-paper/[0.04] focus-visible:outline-1 focus-visible:-outline-offset-4 focus-visible:outline-paper ${on ? "bg-paper/[0.12] hover:bg-paper/[0.12]" : ""}`}
                >
                  {on ? <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-stage-bar" /> : null}
                  <span className={`block font-sans text-[1.55rem] font-semibold leading-none [font-variant-numeric:lining-nums] ${count ? "text-paper" : "text-paper/40"}`}>{count}</span>
                  <span className={`mt-1.5 block truncate font-mono text-[9px] uppercase tracking-[0.08em] max-[359px]:tracking-normal sm:text-[9.5px] sm:tracking-[0.12em] ${count ? "text-paper/80" : "text-paper/40"}`}>
                    {stage === "Prospective" ? (
                      <>
                        <span className="sm:hidden">Prosp.</span>
                        <span className="hidden sm:inline">Prospective</span>
                      </>
                    ) : (
                      stage
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* down to the deals */}
      <SignatureSeam current double className="mt-6 text-pfg/70" />

      <div ref={list} className={`relative mt-4 overflow-hidden py-4 text-center ${bleed} ${pad}`}>
        <EdgePeek className="w-[8.5rem] text-pfg/[0.14]" />
        <h3 ref={heading} tabIndex={-1} className="font-sans text-[1.45rem] font-semibold leading-none text-pfg outline-none sm:text-[1.6rem]">
          Your deals
        </h3>
        <span aria-hidden="true" className="mx-auto mt-3 block h-px w-10 bg-burgundy" />
        <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.2em] text-pfg/50">{filter ? `${visible.length} of ${plural(pipeline.length, "trade", "trades")}` : plural(pipeline.length, "trade", "trades")}</p>
      </div>

      {filter ? (
        <div className="mt-3 flex items-center justify-between gap-3 border-b border-pfg/12 pb-2.5">
          <p className="min-w-0 font-mono text-[10px] uppercase tracking-[0.16em] text-pfg/60">
            Showing <span className="text-pfg">{nameOf(filter)}</span>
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
          <CroppedCorners variant="less" size="w-28 sm:w-36" className="text-pfg/25" />
          <span aria-hidden="true" className="mx-auto block h-px w-10 bg-burgundy" />
          <p className="mt-5 font-text text-[1.15rem] italic text-pfg/80">{emptyLine(filter)}</p>
          <button type="button" onClick={() => setFilter(null)} className="mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-pfg/65 underline decoration-pfg/30 underline-offset-4 transition-colors hover:text-pfg">
            Show every trade
          </button>
        </div>
      ) : null}

      {/* 04 the list's close: the emblem pressed into the page */}
      {pipeline.length ? <BlindEmboss className="mx-auto mt-10 h-11 w-auto text-pbg" /> : null}
    </div>
  );
}
