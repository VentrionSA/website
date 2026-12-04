"use client";

import { motion } from "motion/react";
import { DEAL_STAGES, tradeSummary, type ClientRecord } from "@/lib/client-portal";
import { LogoMark } from "@/components/brand/Logo";
import { TradeCard, type StaffTools } from "./TradeCard";
import { OrgMark, Place } from "./ui";

/**
 * A client's dashboard: their logo, name and (when set) flag, the line Ventrion writes to
 * them, how their trades stand ("4 in progress. 1 action needed. 0 trades completed."),
 * how many sit at each stage, then every trade. The Staff Portal shows the same dashboard
 * for each client, with its own tools on every trade (`staffFor`).
 */

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function Dashboard({
  record,
  fingerprint,
  greeting,
  clientKey,
  staffFor,
}: {
  record: ClientRecord;
  fingerprint?: string;
  greeting?: string;
  clientKey?: string;
  staffFor?: (ref: string) => StaffTools;
}) {
  const pipeline = record.pipeline ?? [];
  const name = record.name ?? "Your dashboard";
  const summary = tradeSummary(pipeline);
  const firstStage = Math.min(...pipeline.map((p) => DEAL_STAGES.indexOf(p.stage)), DEAL_STAGES.indexOf("LOI"));
  const shown = DEAL_STAGES.slice(Math.max(0, firstStage)).map((stage) => ({ stage, count: pipeline.filter((p) => p.stage === stage).length }));
  const quote = record.quote ?? `Every trade we facilitate for ${record.name ?? "you"} is handled as though it were our own.`;

  return (
    <div>
      {/* who they are */}
      <div className="flex items-center gap-4">
        <OrgMark name={name} logo={record.logo} size={62} />
        <div className="min-w-0">
          {greeting ? <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-pmint">{greeting}</p> : null}
          <h2 className="mt-1 font-serif text-[2rem] leading-[1.02] text-pfg sm:text-[2.4rem]">{name}</h2>
          {record.country ? <Place code={record.country} city={record.city} className="mt-1.5 text-[13.5px] text-pfg/70" /> : null}
        </div>
      </div>

      {/* what Ventrion thinks of them */}
      <motion.figure
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="relative mt-5 border-l-2 border-pgold/70 py-1 pl-4"
      >
        <blockquote className="font-serif text-[1.22rem] italic leading-snug text-pfg/90 sm:text-[1.35rem]">&ldquo;{quote}&rdquo;</blockquote>
        <figcaption className="mt-2 flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.22em] text-pfg/50">
          <LogoMark className="h-3.5 w-auto text-pfg/60" /> Ventrion
        </figcaption>
      </motion.figure>

      {/* how it all stands */}
      <p className="mt-6 font-mono text-[10.5px] uppercase leading-relaxed tracking-[0.16em] text-pfg/65">
        <span className="text-pfg">{plural(summary.inProgress, "in progress", "in progress")}.</span>{" "}
        <span className={summary.actionNeeded ? "text-pred" : ""}>{plural(summary.actionNeeded, "action needed", "actions needed")}.</span>{" "}
        <span>{plural(summary.completed, "trade completed", "trades completed")}.</span>
      </p>

      <div
        className="mt-4 grid gap-px overflow-hidden border border-pfg/10 bg-pfg/10"
        style={{ gridTemplateColumns: `repeat(${shown.length}, minmax(0, 1fr))` }}
        role="list"
        aria-label="Trades at each stage"
      >
        {shown.map(({ stage, count }) => (
          <div key={stage} role="listitem" className={`bg-pbg px-0.5 py-2.5 text-center ${count ? "" : "opacity-45"}`}>
            <p className="font-serif text-[1.5rem] leading-none text-pfg [font-variant-numeric:lining-nums]">{count}</p>
            <p className="mt-1 truncate font-mono text-[8.5px] tracking-[0.1em] text-pfg/70 sm:text-[9.5px] sm:tracking-[0.14em]">
              {stage === "Prospective" ? "Prosp." : stage}
            </p>
          </div>
        ))}
      </div>

      <ul className="mt-4 space-y-3">
        {pipeline.map((entry, i) => (
          <TradeCard key={`${entry.ref ?? entry.counterparty}-${i}`} entry={entry} fingerprint={fingerprint} clientKey={clientKey} staff={staffFor?.(entry.ref ?? "")} />
        ))}
      </ul>
    </div>
  );
}
