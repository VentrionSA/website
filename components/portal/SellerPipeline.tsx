"use client";

import { useState } from "react";
import { BadgeCheck, Building2, ChevronDown, Globe2, Hourglass, MapPin, Package, UserRound } from "lucide-react";
import { DEAL_STAGES, EXPEDITE_AFTER_DAYS, type DealStage, type PipelineEntry, type PipelineTone } from "@/lib/client-portal";

/**
 * The tracker: each trade followed like a parcel. A reference, where it is now in one
 * line, a progress rail from LOI to ICPO, the goods, the counterparty's file (company,
 * the person Ventrion deals with, country, standing), and every movement logged. A trade
 * with no movement for a week can be expedited.
 */

const MINT = "#8cc5a8";
const CHAMPAGNE = "#f6dcb0";
const BG = "#0b231c";

const TONE: Record<PipelineTone, { label: string; color: string }> = {
  progress: { label: "Moving", color: MINT },
  waiting: { label: "Awaiting counterparty", color: CHAMPAGNE },
  todo: { label: "Queued", color: "rgba(244,240,230,0.7)" },
};

/** "2026-12-02" → "2 Dec 2026" (left as it is if it is not a date). */
function formatDate(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const [y, m, d] = value.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function daysSince(value?: string) {
  const t = value ? Date.parse(value) : NaN;
  return Number.isFinite(t) ? Math.max(0, Math.floor((Date.now() - t) / 86_400_000)) : null;
}

/** LOI to ICPO, with the meeting first only when the trade is at it. */
function stagesFor(entry: PipelineEntry): DealStage[] {
  return entry.stage === "Meeting" ? [...DEAL_STAGES] : DEAL_STAGES.filter((s) => s !== "Meeting");
}

/** The rail: a bar filled to the current stage, the stage itself pulsing. */
function Rail({ entry }: { entry: PipelineEntry }) {
  const stages = stagesFor(entry);
  const current = Math.max(0, stages.indexOf(entry.stage));
  const pct = stages.length > 1 ? (current / (stages.length - 1)) * 100 : 100;
  return (
    <div className="mt-5" aria-label={`Stage ${current + 1} of ${stages.length}: ${entry.stage}`} role="img">
      <div className="relative mx-[7px] h-[3px] rounded-full bg-paper/12">
        <div className="absolute inset-y-0 left-0 rounded-full bg-[linear-gradient(90deg,#8cc5a8,#b52336)]" style={{ width: `${pct}%` }} />
        {stages.map((s, i) => {
          const left = stages.length > 1 ? (i / (stages.length - 1)) * 100 : 0;
          const done = i < current;
          const now = i === current;
          return (
            <span key={s} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${left}%` }}>
              {now ? (
                <span className="relative flex h-[15px] w-[15px]">
                  <span className="absolute inset-0 animate-ping rounded-full bg-burgundy/60 [animation-duration:2.2s]" />
                  <span className="relative h-[15px] w-[15px] rounded-full bg-burgundy ring-[3px] ring-[#0b231c]" />
                </span>
              ) : (
                <span
                  className="block h-[9px] w-[9px] rounded-full ring-[3px] ring-[#0b231c]"
                  style={{ backgroundColor: done ? MINT : "rgba(244,240,230,0.22)" }}
                />
              )}
            </span>
          );
        })}
      </div>
      <div className="mt-3 flex justify-between">
        {stages.map((s, i) => (
          <span
            key={s}
            className={`w-0 whitespace-nowrap text-center font-mono text-[9.5px] tracking-[0.12em] [&>span]:-translate-x-1/2 [&>span]:inline-block first:[&>span]:translate-x-0 last:[&>span]:-translate-x-full ${
              i === current ? "text-paper" : i < current ? "text-paper/60" : "text-paper/30"
            }`}
          >
            <span>{s}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Expedite({ entry, fingerprint, days }: { entry: PipelineEntry; fingerprint: string; days: number | null }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "unavailable" | "error">("idle");
  if (days === null || days < EXPEDITE_AFTER_DAYS || entry.stage === "ICPO") return null;
  const send = async () => {
    setState("sending");
    try {
      const res = await fetch("/api/portal/expedite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fingerprint, counterparty: entry.counterparty }),
      });
      const data = (await res.json()) as { status: string };
      setState(data.status === "sent" ? "sent" : data.status === "unavailable" ? "unavailable" : "error");
    } catch {
      setState("error");
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-paper/10 px-4 py-3 sm:px-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#f6dcb0]">Idle {days} days</p>
      {state === "sent" ? (
        <p className="ml-auto font-mono text-[10px] uppercase tracking-[0.16em] text-[#8cc5a8]">Expedite requested</p>
      ) : state === "unavailable" || state === "error" ? (
        <p className="ml-auto text-[13px] text-paper/70">Not sent. Contact Ventrion directly.</p>
      ) : (
        <button
          type="button"
          onClick={send}
          disabled={state === "sending"}
          className="ml-auto border border-[#f6dcb0]/50 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#f6dcb0] transition-colors hover:bg-[#f6dcb0] hover:text-[#0b231c] disabled:opacity-50"
        >
          {state === "sending" ? "Sending…" : "Expedite"}
        </button>
      )}
    </div>
  );
}

function Fact({ label, value, icon: Icon }: { label: string; value?: string; icon?: typeof Package }) {
  if (!value) return null;
  return (
    <div className="min-w-0 bg-[#0b231c] px-3 py-2.5">
      <dt className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-paper/45">
        {Icon ? <Icon className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" /> : null}
        {label}
      </dt>
      <dd className="mt-1 break-words text-[14px] leading-snug text-paper">{value}</dd>
    </div>
  );
}

/** The counterparty's file: who they are, who Ventrion deals with there, and their standing. */
function CounterpartyFile({ entry }: { entry: PipelineEntry }) {
  const [open, setOpen] = useState(true);
  const c = entry.contact;
  return (
    <div className="border-t border-paper/10">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] text-paper/60 transition-colors hover:text-paper sm:px-5"
      >
        Counterparty file
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} strokeWidth={1.5} aria-hidden="true" />
      </button>
      {open ? (
        <div className="px-4 pb-4 sm:px-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-paper/15 bg-black/20">
              <Building2 className="h-4.5 w-4.5 text-paper/70" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-serif text-[1.3rem] leading-tight text-paper">{entry.company ?? entry.counterparty}</p>
              <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em] text-paper/50">
                {entry.country ? (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
                    {entry.country}
                  </span>
                ) : null}
                {entry.sector ? <span>{entry.sector}</span> : null}
                {entry.website ? (
                  <span className="flex items-center gap-1">
                    <Globe2 className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
                    {entry.website}
                  </span>
                ) : null}
              </p>
            </div>
          </div>
          {entry.about ? <p className="mt-3 text-[13.5px] leading-relaxed text-paper/75">{entry.about}</p> : null}
          <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden border border-paper/10 bg-paper/10">
            {c?.name ? <Fact label="Your contact" value={c.title ? `${c.name} · ${c.title}` : c.name} icon={UserRound} /> : null}
            <Fact label="Role" value={entry.side} />
            <Fact label="Registration" value={entry.registration} />
            <div className="min-w-0 bg-[#0b231c] px-3 py-2.5">
              <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-paper/45">Due diligence</dt>
              <dd className={`mt-1 flex items-center gap-1.5 text-[14px] ${entry.verified ? "text-[#8cc5a8]" : "text-[#f6dcb0]"}`}>
                {entry.verified ? (
                  <BadgeCheck className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Hourglass className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                )}
                {entry.verified ? "Passed" : "In progress"}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}
    </div>
  );
}

function Shipment({ entry, fingerprint, index }: { entry: PipelineEntry; fingerprint: string; index: number }) {
  const tone = TONE[entry.tone ?? "waiting"];
  const stages = stagesFor(entry);
  const expected = entry.next ?? stages[stages.indexOf(entry.stage) + 1];
  const days = daysSince(entry.updated);
  const events = [...(entry.events ?? [])].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  return (
    <li className="overflow-hidden border border-paper/12 bg-black/15">
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em]">
          <span className="text-paper/45">
            Ref <span className="text-paper/80">{entry.ref ?? `VNR-${String(index + 1).padStart(3, "0")}`}</span>
          </span>
          <span className="flex items-center gap-1.5" style={{ color: tone.color }}>
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tone.color }} />
            {tone.label}
          </span>
        </div>
        <p className="mt-3 font-serif text-[1.55rem] leading-[1.1] text-paper sm:text-[1.75rem]">{entry.counterparty}</p>
        <p className="mt-1.5 text-[15px] text-paper">
          <span className="font-mono text-[12px] tracking-[0.1em] text-[#e8919c]">{entry.stage}</span>
          <span className="text-paper/40"> · </span>
          {entry.status}
        </p>

        <Rail entry={entry} />

        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden border border-paper/10 bg-paper/10 sm:grid-cols-4">
          <Fact label="Product" value={entry.product} icon={Package} />
          <Fact label="Quantity" value={entry.quantity} />
          <Fact label="Term" value={entry.term} />
          <Fact label={entry.eta ? "Next · expected" : "Next"} value={expected ? (entry.eta ? `${expected} · ${formatDate(entry.eta)}` : expected) : "Complete"} />
        </dl>

        {entry.reason || entry.detail ? (
          <div className="mt-4 border-l-2 border-[#f6dcb0] bg-[#f6dcb0]/[0.06] px-3.5 py-2.5">
            {entry.detail ? <p className="text-[14px] leading-relaxed text-paper">{entry.detail}</p> : null}
            {entry.reason ? <p className={`text-[13.5px] leading-relaxed text-[#f6dcb0] ${entry.detail ? "mt-1" : ""}`}>{entry.reason}</p> : null}
          </div>
        ) : null}
      </div>

      <CounterpartyFile entry={entry} />

      {events.length ? (
        <div className="border-t border-paper/10 px-4 py-4 sm:px-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/60">Movement</p>
          <ol className="mt-3 space-y-0 border-l border-paper/15 pl-4">
            {events.map((ev, i) => (
              <li key={`${ev.date}-${i}`} className="relative pb-3 last:pb-0">
                <span
                  aria-hidden="true"
                  className="absolute -left-[1.3rem] top-[0.4rem] h-2 w-2 rounded-full ring-[3px] ring-[#0b231c]"
                  style={{ backgroundColor: i === 0 ? "#b52336" : MINT }}
                />
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-mono text-[10px] tracking-[0.12em] text-paper/45">{formatDate(ev.date)}</span>
                  <span className={`text-[13.5px] ${i === 0 ? "text-paper" : "text-paper/70"}`}>{ev.label}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <Expedite entry={entry} fingerprint={fingerprint} days={days} />
      {entry.updated ? (
        <p className="border-t border-paper/10 px-4 py-2.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-paper/40 sm:px-5">
          Last scan {formatDate(entry.updated)}
          {days !== null ? ` · ${days === 0 ? "today" : `${days}d ago`}` : ""}
        </p>
      ) : null}
    </li>
  );
}

export function SellerPipeline({ pipeline, fingerprint }: { pipeline: PipelineEntry[]; fingerprint: string }) {
  const counts = DEAL_STAGES.map((stage) => ({ stage, count: pipeline.filter((p) => p.stage === stage).length }));
  const shown = counts[0].count > 0 ? counts : counts.slice(1);
  return (
    <div className="mt-5">
      <div
        className="grid gap-px overflow-hidden border border-paper/10 bg-paper/10"
        style={{ gridTemplateColumns: `repeat(${shown.length}, minmax(0, 1fr))` }}
        role="list"
        aria-label="Trades at each stage"
      >
        {shown.map(({ stage, count }) => (
          <div key={stage} role="listitem" className={`px-1 py-2.5 text-center ${count ? "" : "opacity-45"}`} style={{ backgroundColor: BG }}>
            <p className="font-serif text-[1.5rem] leading-none text-paper [font-variant-numeric:lining-nums]">{count}</p>
            <p className="mt-1 font-mono text-[9px] tracking-[0.14em] text-paper/70">{stage}</p>
          </div>
        ))}
      </div>

      <ul className="mt-4 space-y-3">
        {pipeline.map((entry, i) => (
          <Shipment key={`${entry.counterparty}-${i}`} entry={entry} fingerprint={fingerprint} index={i} />
        ))}
      </ul>
    </div>
  );
}
