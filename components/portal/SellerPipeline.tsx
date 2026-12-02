"use client";

import { useState } from "react";
import { DEAL_STAGES, EXPEDITE_AFTER_DAYS, type DealStage, type PipelineEntry, type PipelineTone } from "@/lib/client-portal";

/**
 * The client portal for a client following several counterparties (a seller tracking
 * buyers): how many sit at each stage, then each counterparty on its own track, with what
 * is happening and, where it is pending, why. LOI first; a meeting comes before it only
 * for a counterparty that has one. Any stage can lead straight to a later one.
 */

const MINT = "#8cc5a8";
const CHAMPAGNE = "#f6dcb0";

const TONE: Record<PipelineTone, { label: string; color: string; border: string }> = {
  progress: { label: "Moving", color: MINT, border: "rgba(140,197,168,0.45)" },
  waiting: { label: "Waiting", color: CHAMPAGNE, border: "rgba(246,220,176,0.4)" },
  todo: { label: "To do", color: "rgba(244,240,230,0.7)", border: "rgba(244,240,230,0.25)" },
};

/** "2026-12-02" → "2 Dec 2026" (left as it is if it is not a date). */
function formatDate(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const [y, m, d] = value.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/** The stages a counterparty's track shows: LOI to ICPO, with the meeting first when it is at one. */
function stagesFor(entry: PipelineEntry): DealStage[] {
  return entry.stage === "Meeting" ? [...DEAL_STAGES] : DEAL_STAGES.filter((s) => s !== "Meeting");
}

function Track({ entry }: { entry: PipelineEntry }) {
  const stages = stagesFor(entry);
  const current = stages.indexOf(entry.stage);
  const next = entry.next ? stages.indexOf(entry.next) : current + 1;
  return (
    <ol className="mt-4 grid" style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }} aria-label={`${entry.counterparty}: stages`}>
      {stages.map((stage, i) => {
        const state = i < current ? "done" : i === current ? "current" : i === next ? "next" : "ahead";
        return (
          <li key={stage} className="relative flex flex-col items-center" aria-current={state === "current" ? "step" : undefined}>
            {/* the line to the next stage */}
            {i < stages.length - 1 ? (
              <span
                aria-hidden="true"
                className={`absolute left-1/2 top-[7px] h-px w-full ${i < current ? "bg-[#8cc5a8]/60" : i === current ? "bg-[linear-gradient(90deg,rgba(181,35,54,0.9),rgba(244,240,230,0.18))]" : "bg-paper/15"}`}
              />
            ) : null}
            <span className="relative flex h-[15px] w-[15px] items-center justify-center">
              {state === "current" ? (
                <>
                  <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-burgundy/50 [animation-duration:2.4s]" />
                  <span className="relative h-[15px] w-[15px] rounded-full bg-burgundy ring-2 ring-[#0b231c]" />
                </>
              ) : state === "done" ? (
                <span className="h-[9px] w-[9px] rounded-full ring-2 ring-[#0b231c]" style={{ backgroundColor: MINT }} />
              ) : state === "next" ? (
                <span className="h-[11px] w-[11px] rounded-full border border-dashed bg-[#0b231c]" style={{ borderColor: MINT }} />
              ) : (
                <span className="h-[9px] w-[9px] rounded-full border border-paper/30 bg-[#0b231c]" />
              )}
            </span>
            <span
              className={`mt-2 font-mono text-[9.5px] tracking-[0.12em] sm:text-[10px] ${
                state === "current" ? "text-paper" : state === "next" ? "text-[#8cc5a8]" : state === "done" ? "text-paper/60" : "text-paper/35"
              }`}
            >
              {stage}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function daysSince(value?: string) {
  const t = value ? Date.parse(value) : NaN;
  return Number.isFinite(t) ? Math.floor((Date.now() - t) / 86_400_000) : 0;
}

/** After a stretch with no movement, the client can ask Ventrion to follow the counterparty up. */
function Expedite({ entry, fingerprint }: { entry: PipelineEntry; fingerprint: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "unavailable" | "error">("idle");
  const days = daysSince(entry.updated);
  if (days < EXPEDITE_AFTER_DAYS || entry.stage === "ICPO") return null;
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
    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-paper/10 pt-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-paper/50">No movement for {days} days</p>
      {state === "sent" ? (
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8cc5a8]">Ventrion has been asked to follow up</p>
      ) : state === "unavailable" || state === "error" ? (
        <p className="text-[13px] text-paper/70">Could not send just now. Please contact Ventrion directly.</p>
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

function Counterparty({ entry, fingerprint }: { entry: PipelineEntry; fingerprint: string }) {
  const tone = TONE[entry.tone ?? "waiting"];
  const stages = stagesFor(entry);
  const expected = entry.next ?? stages[stages.indexOf(entry.stage) + 1];
  return (
    <li className="border border-paper/12 bg-black/15 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <p className="font-serif text-[1.45rem] leading-tight text-paper">{entry.counterparty}</p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/50">
            {entry.stage}
            {expected ? <span className="text-paper/35"> → {expected}</span> : null}
          </p>
        </div>
        <span
          className="inline-flex items-center gap-2 border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em]"
          style={{ color: tone.color, borderColor: tone.border }}
        >
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tone.color }} />
          {entry.status}
        </span>
      </div>

      {entry.product || entry.quantity || entry.term ? (
        <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.12em]">
          {[["Product", entry.product], ["Quantity", entry.quantity], ["Term", entry.term]].map(([k, v]) =>
            v ? (
              <div key={k} className="flex gap-1.5">
                <dt className="text-paper/45">{k}</dt>
                <dd className="text-paper/85">{v}</dd>
              </div>
            ) : null,
          )}
        </dl>
      ) : null}

      <Track entry={entry} />

      {entry.detail ? <p className="mt-4 text-[14.5px] leading-relaxed text-paper/85">{entry.detail}</p> : null}
      {entry.reason ? (
        <p className="mt-3 flex items-start gap-3 text-[14.5px] leading-relaxed text-paper">
          <span aria-hidden="true" className="relative mt-[0.45em] flex h-2 w-2 shrink-0">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#f6dcb0]/60 [animation-duration:2.6s]" />
            <span className="relative h-2 w-2 rounded-full bg-[#f6dcb0]" />
          </span>
          {entry.reason}
        </p>
      ) : null}
      <Expedite entry={entry} fingerprint={fingerprint} />
      {entry.updated ? <p className="mt-3 font-mono text-[10px] tracking-[0.12em] text-paper/40">Updated {formatDate(entry.updated)}</p> : null}
    </li>
  );
}

export function SellerPipeline({ pipeline, fingerprint }: { pipeline: PipelineEntry[]; fingerprint: string }) {
  const counts = DEAL_STAGES.map((stage) => ({ stage, count: pipeline.filter((p) => p.stage === stage).length }));
  const hasMeeting = counts[0].count > 0;
  const shown = hasMeeting ? counts : counts.slice(1);
  return (
    <div className="mt-6">
      {/* how many at each stage */}
      <div
        className="grid gap-px overflow-hidden border border-paper/10 bg-paper/10"
        style={{ gridTemplateColumns: `repeat(${shown.length}, minmax(0, 1fr))` }}
        role="list"
        aria-label="Counterparties at each stage"
      >
        {shown.map(({ stage, count }) => (
          <div key={stage} role="listitem" className={`bg-[#0b231c] px-1 py-3 text-center ${count ? "" : "opacity-50"}`}>
            <p className={`font-serif text-[1.7rem] leading-none [font-variant-numeric:lining-nums] ${count ? "text-paper" : "text-paper/40"}`}>{count}</p>
            <p className={`mt-1.5 font-mono text-[9.5px] tracking-[0.14em] ${count ? "text-paper/80" : "text-paper/40"}`}>{stage}</p>
            <span aria-hidden="true" className={`mx-auto mt-2 block h-[2px] w-6 ${count ? "bg-burgundy" : "bg-transparent"}`} />
          </div>
        ))}
      </div>

      <ul className="mt-5 space-y-3">
        {pipeline.map((entry) => (
          <Counterparty key={entry.counterparty} entry={entry} fingerprint={fingerprint} />
        ))}
      </ul>
    </div>
  );
}
