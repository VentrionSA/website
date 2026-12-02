"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  CircleCheck,
  CircleX,
  Eye,
  EyeOff,
  Hourglass,
  Plus,
  ShieldAlert,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import {
  DEAL_STAGES,
  PRODUCTS,
  TIERS,
  TIER_COPY,
  type Diligence,
  type Outcome,
  type Priority,
  type Profile,
  type Tier,
} from "@/lib/control/profiles";
import { formatWhen } from "./format";
import { Documents } from "./Documents";

/**
 * One profile in the Staff Portal: folded, the essentials (priority, stage, due diligence,
 * the current step); opened, everything: who we know there and who brought the connection,
 * the stage (any stage can be chosen, so a deal can jump ahead), current and next steps,
 * the reason the client sees, due diligence, the priority and why it stands where it does,
 * the events log, internal notes (hidden until asked for), and the report to the
 * authorities. Every change worth remembering goes into the events log by itself.
 */

export type Change = { profile: Profile; event?: { text: string; outcome: Outcome } };

const LEVEL = {
  High: "bg-[#b52336] text-white",
  Medium: "bg-[#b9852c] text-white",
  Low: "bg-[#123b30]/10 text-[#123b30]",
};

const OUTCOME: Record<Outcome, { label: string; dot: string }> = {
  positive: { label: "Progress", dot: "bg-[#2f7a5b]" },
  neutral: { label: "Update", dot: "bg-[#123b30]/35" },
  negative: { label: "Setback", dot: "bg-[#b52336]" },
};

const DILIGENCE: Record<Diligence, { label: string; icon: typeof Check; chip: string }> = {
  pending: { label: "Due diligence pending", icon: Hourglass, chip: "text-[#8a6320]" },
  passed: { label: "Due diligence passed", icon: CircleCheck, chip: "text-[#24604a]" },
  failed: { label: "Due diligence failed", icon: CircleX, chip: "text-[#b52336]" },
};

const label = "font-sans text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#123b30]/60";
const input =
  "w-full min-w-0 rounded-xl border border-[#123b30]/15 bg-white px-3 py-2.5 text-[16px] leading-snug text-[#123b30] outline-none transition-colors placeholder:text-[#123b30]/35 focus:border-[#123b30]/45";

function Section({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="border-t border-[#123b30]/10 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className={label}>{title}</h4>
        {aside}
      </div>
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

/** A text box that saves when it loses focus, and only if something changed. */
function TextField({
  value,
  onSave,
  placeholder,
  rows = 2,
  ariaLabel,
}: {
  value: string;
  onSave: (value: string) => void;
  placeholder?: string;
  rows?: number;
  ariaLabel: string;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <textarea
      value={draft}
      rows={rows}
      placeholder={placeholder}
      aria-label={ariaLabel}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        if (draft.trim() !== value.trim()) onSave(draft.trim());
      }}
      className={`${input} resize-y`}
    />
  );
}

export function ProfileCard({
  profile,
  priority,
  open,
  onToggle,
  onChange,
  onReport,
  onRemove,
}: {
  profile: Profile;
  priority: Priority;
  open: boolean;
  onToggle: () => void;
  onChange: (change: Change) => void;
  onReport: () => void;
  onRemove: () => void;
}) {
  const [notesShown, setNotesShown] = useState(false);
  const [contact, setContact] = useState({ name: "", role: "" });
  const [entry, setEntry] = useState<{ text: string; outcome: Outcome }>({ text: "", outcome: "neutral" });
  const [confirmRemove, setConfirmRemove] = useState(false);
  const dd = DILIGENCE[profile.diligence];
  const DdIcon = dd.icon;
  const reported = profile.reports.length > 0;
  const events = [...profile.events].sort((a, b) => b.at.localeCompare(a.at));

  const set = (patch: Partial<Profile>, event?: Change["event"]) => onChange({ profile: { ...profile, ...patch }, event });

  return (
    <li className={`overflow-hidden rounded-[20px] border bg-white/80 shadow-[0_1px_0_rgba(18,59,48,0.04)] ${reported ? "border-[#b52336]/45" : "border-[#123b30]/12"}`}>
      {/* folded: the essentials */}
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-start gap-3 px-4 py-4 text-left sm:gap-4 sm:px-5">
        <span className={`mt-0.5 flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-2xl ${LEVEL[priority.level]}`} title={`Priority ${priority.score} of 100`}>
          <span className="text-[15px] font-semibold leading-none tabular-nums">{priority.score}</span>
          <span className="mt-0.5 text-[8.5px] font-semibold uppercase tracking-[0.08em] opacity-85">{priority.level}</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="break-words font-serif text-[1.35rem] leading-tight text-[#123b30]">{profile.name}</span>
            {reported ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#b52336] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white">
                <ShieldAlert className="h-3 w-3" strokeWidth={2} aria-hidden="true" /> Reported
              </span>
            ) : null}
          </span>
          <span className="mt-1 block break-words text-[12.5px] text-[#123b30]/60">
            {[profile.market, profile.role, profile.trackedBy ? `Followed by ${profile.trackedBy}` : null].filter(Boolean).join(" · ") ||
              (profile.kind === "person" ? "Person" : "Company")}
          </span>
          <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px]">
            {profile.stage && profile.tier === "active" ? (
              <span className="rounded-full border border-[#123b30]/20 px-2 py-0.5 font-sans font-semibold tracking-[0.06em] text-[#123b30]">{profile.stage}</span>
            ) : null}
            {profile.product || profile.quantity ? (
              <span className="text-[#123b30]/70">{[profile.product, profile.quantity].filter(Boolean).join(" · ")}</span>
            ) : null}
            <span className={`inline-flex items-center gap-1 ${dd.chip}`}>
              <DdIcon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              {profile.diligence === "passed" ? "DD passed" : profile.diligence === "failed" ? "DD failed" : "DD pending"}
            </span>
          </span>
          {profile.currentStep ? <span className="mt-2 line-clamp-2 block break-words text-[14px] leading-snug text-[#123b30]/85">{profile.currentStep}</span> : null}
        </span>
        <ChevronDown className={`mt-1 h-5 w-5 shrink-0 text-[#123b30]/50 transition-transform duration-300 ${open ? "rotate-180" : ""}`} strokeWidth={1.5} aria-hidden="true" />
      </button>

      {open ? (
        <div className="space-y-4 px-4 pb-5 sm:px-5">
          {/* the stage: any one can be chosen, so a deal can jump ahead */}
          {profile.tier === "active" ? (
            <Section title="Stage" aside={<span className="text-[11.5px] text-[#123b30]/50">Tap to move · any stage can follow</span>}>
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {DEAL_STAGES.map((stage) => {
                  const at = profile.stage === stage;
                  const passed = profile.stage ? DEAL_STAGES.indexOf(stage) < DEAL_STAGES.indexOf(profile.stage) : false;
                  return (
                    <button
                      key={stage}
                      type="button"
                      aria-pressed={at}
                      onClick={() => {
                        if (at) return;
                        const from = profile.stage;
                        const forward = !from || DEAL_STAGES.indexOf(stage) > DEAL_STAGES.indexOf(from);
                        set({ stage }, { text: from ? `Stage moved from ${from} to ${stage}.` : `Stage set to ${stage}.`, outcome: forward ? "positive" : "negative" });
                      }}
                      className={`h-10 rounded-xl border text-[13px] font-semibold tracking-[0.04em] transition-colors ${
                        at
                          ? "border-[#b52336] bg-[#b52336] text-white"
                          : passed
                            ? "border-[#2f7a5b]/30 bg-[#2f7a5b]/[0.08] text-[#24604a]"
                            : "border-[#123b30]/15 bg-white text-[#123b30]/70 hover:border-[#123b30]/40"
                      }`}
                    >
                      {stage}
                    </button>
                  );
                })}
              </div>
            </Section>
          ) : null}

          <Section title="The deal">
            <div className="grid gap-1.5 sm:grid-cols-3">
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#123b30]/[0.05] p-1 text-[13px] font-medium sm:col-span-3">
                {[...PRODUCTS, "Other"].map((p) => {
                  const other = p === "Other";
                  const on = other ? !!profile.product && !(PRODUCTS as readonly string[]).includes(profile.product) : profile.product === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        const product = other ? (window.prompt("Which product?", on ? profile.product : "") ?? "").trim() : p;
                        if (product && product !== profile.product) set({ product }, { text: `Product: ${product}.`, outcome: "neutral" });
                      }}
                      className={`rounded-lg px-2 py-2.5 ${on ? "bg-white text-[#123b30] shadow-sm" : "text-[#123b30]/55"}`}
                    >
                      {other && on ? profile.product : p}
                    </button>
                  );
                })}
              </div>
              <TextField ariaLabel="Quantity" rows={1} value={profile.quantity ?? ""} placeholder="Quantity, e.g. 50,000 MT" onSave={(v) => set({ quantity: v || undefined }, v ? { text: `Quantity: ${v}.`, outcome: "neutral" } : undefined)} />
              <div className="sm:col-span-2">
                <TextField ariaLabel="Term" rows={1} value={profile.term ?? ""} placeholder="Term, e.g. 12-month contract" onSave={(v) => set({ term: v || undefined }, v ? { text: `Term: ${v}.`, outcome: "neutral" } : undefined)} />
              </div>
            </div>
          </Section>

          <Section title="Documents">
            <Documents profileId={profile.id} />
          </Section>

          <Section title="Current step">
            <TextField
              ariaLabel="Current step"
              value={profile.currentStep}
              placeholder="Where it stands now"
              onSave={(v) => set({ currentStep: v }, v ? { text: `Current step: ${v}`, outcome: "neutral" } : undefined)}
            />
          </Section>
          <Section title="Next step">
            <TextField
              ariaLabel="Next step"
              value={profile.nextStep}
              placeholder="What happens next, and who moves"
              onSave={(v) => set({ nextStep: v }, v ? { text: `Next step: ${v}`, outcome: "neutral" } : undefined)}
            />
          </Section>

          {profile.trackedBy ? (
            <Section title={`Reason ${profile.trackedBy} sees`} aside={<span className="text-[11.5px] text-[#123b30]/50">Client portal</span>}>
              <TextField
                ariaLabel={`Reason ${profile.trackedBy} sees`}
                value={profile.clientReason ?? ""}
                placeholder="Why it is pending, in words for the client"
                onSave={(v) => set({ clientReason: v || undefined }, { text: v ? `Reason for ${profile.trackedBy}: ${v}` : `Reason for ${profile.trackedBy} cleared.`, outcome: "neutral" })}
              />
            </Section>
          ) : null}

          <Section title="Who we know there">
            <ul className="space-y-1.5">
              {profile.known.map((person, i) => (
                <li key={`${person.name}-${i}`} className="flex items-center gap-2 rounded-xl bg-[#123b30]/[0.04] px-3 py-2">
                  <UserRound className="h-4 w-4 shrink-0 text-[#123b30]/50" strokeWidth={1.5} aria-hidden="true" />
                  <span className="min-w-0 flex-1 break-words text-[14.5px]">
                    {person.name}
                    {person.role && person.role !== person.name ? <span className="text-[#123b30]/55"> · {person.role}</span> : null}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${person.name}`}
                    onClick={() => set({ known: profile.known.filter((_, j) => j !== i) })}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#123b30]/45 hover:bg-[#123b30]/5 hover:text-[#123b30]"
                  >
                    <X className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </li>
              ))}
              {!profile.known.length ? <li className="text-[13.5px] text-[#123b30]/50">No one recorded yet.</li> : null}
            </ul>
            <form
              className="mt-2 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                const name = contact.name.trim();
                if (!name) return;
                set({ known: [...profile.known, { name, role: contact.role.trim() || undefined }] }, { text: `Contact added: ${name}${contact.role.trim() ? ` (${contact.role.trim()})` : ""}.`, outcome: "positive" });
                setContact({ name: "", role: "" });
              }}
            >
              <input value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} placeholder="Name" aria-label="Contact name" className={input} />
              <input value={contact.role} onChange={(e) => setContact({ ...contact, role: e.target.value })} placeholder="Role" aria-label="Contact role" className={input} />
              <button type="submit" aria-label="Add contact" className="flex h-[46px] w-11 items-center justify-center rounded-xl bg-[#123b30] text-white">
                <Plus className="h-4 w-4" strokeWidth={2} />
              </button>
            </form>
          </Section>

          <Section title="Who brought the connection">
            <div className="grid gap-1.5 sm:grid-cols-[minmax(0,1fr)_auto]">
              <TextField
                ariaLabel="Introduced by"
                rows={1}
                value={profile.introducedBy.name}
                placeholder="Name of the person who introduced us"
                onSave={(v) => set({ introducedBy: { ...profile.introducedBy, name: v } }, v ? { text: `Introduced by ${v}.`, outcome: "neutral" } : undefined)}
              />
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#123b30]/[0.05] p-1 text-[12.5px] font-medium">
                {(["inside", "outside", "unknown"] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    aria-pressed={profile.introducedBy.side === side}
                    onClick={() => set({ introducedBy: { ...profile.introducedBy, side } })}
                    className={`rounded-lg px-2.5 py-2 ${profile.introducedBy.side === side ? "bg-white text-[#123b30] shadow-sm" : "text-[#123b30]/55"}`}
                  >
                    {side === "inside" ? "Inside" : side === "outside" ? "Outside" : "Not known"}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-1.5 text-[12px] text-[#123b30]/50">From inside or outside {profile.kind === "company" ? profile.name : "their organisation"}.</p>
          </Section>

          <Section title="Due diligence">
            <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#123b30]/[0.05] p-1 text-[13px] font-medium">
              {(["pending", "passed", "failed"] as const).map((state) => {
                const Icon = DILIGENCE[state].icon;
                const on = profile.diligence === state;
                return (
                  <button
                    key={state}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      if (on) return;
                      set(
                        { diligence: state },
                        { text: state === "passed" ? "Due diligence passed." : state === "failed" ? "Due diligence failed." : "Due diligence reopened.", outcome: state === "passed" ? "positive" : state === "failed" ? "negative" : "neutral" },
                      );
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 ${on ? `bg-white shadow-sm ${DILIGENCE[state].chip}` : "text-[#123b30]/55"}`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    {state === "pending" ? "Pending" : state === "passed" ? "Passed" : "Failed"}
                  </button>
                );
              })}
            </div>
          </Section>

          <Section title="Priority">
            <div className="flex items-center gap-3">
              <span className={`flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl ${LEVEL[priority.level]}`}>
                <span className="text-[19px] font-semibold leading-none tabular-nums">{priority.score}</span>
                <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] opacity-85">{priority.level}</span>
              </span>
              <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[#123b30]/10">
                <div className={`h-full rounded-full ${priority.level === "High" ? "bg-[#b52336]" : priority.level === "Medium" ? "bg-[#b9852c]" : "bg-[#123b30]/40"}`} style={{ width: `${priority.score}%` }} />
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  aria-label="Raise the priority"
                  disabled={profile.manual >= 5}
                  onClick={() => set({ manual: profile.manual + 1 }, { text: "Priority raised by hand.", outcome: "neutral" })}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#123b30]/15 bg-white disabled:opacity-40"
                >
                  <ArrowUp className="h-4 w-4" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  aria-label="Lower the priority"
                  disabled={profile.manual <= -5}
                  onClick={() => set({ manual: profile.manual - 1 }, { text: "Priority lowered by hand.", outcome: "neutral" })}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#123b30]/15 bg-white disabled:opacity-40"
                >
                  <ArrowDown className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
            <ul className="mt-3 space-y-1 text-[13px]">
              {priority.factors.map((f) => (
                <li key={f.label} className="flex justify-between gap-3 text-[#123b30]/70">
                  <span className="min-w-0 break-words">{f.label}</span>
                  <span className={`shrink-0 tabular-nums ${f.points < 0 ? "text-[#b52336]" : ""}`}>{f.points > 0 && f !== priority.factors[0] ? `+${f.points}` : f.points}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[12px] leading-relaxed text-[#123b30]/50">
              Works itself out from the stage and the events: progress lifts it, a setback pulls it down, silence lowers it.
            </p>
          </Section>

          <Section title="Events log">
            <form
              className="grid gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                const text = entry.text.trim();
                if (!text) return;
                onChange({ profile, event: { text, outcome: entry.outcome } });
                setEntry({ text: "", outcome: entry.outcome });
              }}
            >
              <input value={entry.text} onChange={(e) => setEntry({ ...entry, text: e.target.value })} placeholder="What happened" aria-label="What happened" className={input} />
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-1.5">
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#123b30]/[0.05] p-1 text-[12.5px] font-medium">
                  {(["positive", "neutral", "negative"] as const).map((o) => (
                    <button
                      key={o}
                      type="button"
                      aria-pressed={entry.outcome === o}
                      onClick={() => setEntry({ ...entry, outcome: o })}
                      className={`flex items-center justify-center gap-1.5 rounded-lg px-1.5 py-2 ${entry.outcome === o ? "bg-white text-[#123b30] shadow-sm" : "text-[#123b30]/55"}`}
                    >
                      <span className={`h-2 w-2 rounded-full ${OUTCOME[o].dot}`} aria-hidden="true" />
                      {OUTCOME[o].label}
                    </button>
                  ))}
                </div>
                <button type="submit" className="rounded-xl bg-[#123b30] px-4 text-[13.5px] font-medium text-white">
                  Log
                </button>
              </div>
            </form>
            <ol className="mt-3 space-y-3">
              {events.map((event) => (
                <li key={event.id} className="flex gap-3">
                  <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${OUTCOME[event.outcome].dot}`} title={OUTCOME[event.outcome].label} aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block break-words text-[14px] leading-snug text-[#123b30]">{event.text}</span>
                    <span className="mt-0.5 block text-[11.5px] text-[#123b30]/50">
                      {formatWhen(event.at)} · {OUTCOME[event.outcome].label}
                    </span>
                  </span>
                </li>
              ))}
              {!events.length ? <li className="text-[13.5px] text-[#123b30]/50">Nothing logged yet.</li> : null}
            </ol>
          </Section>

          <Section title="Internal notes">
            {notesShown ? (
              <>
                <TextField ariaLabel="Internal notes" rows={4} value={profile.notes} placeholder="For Ventrion only" onSave={(v) => set({ notes: v })} />
                <button type="button" onClick={() => setNotesShown(false)} className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-[#123b30]/60">
                  <EyeOff className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> Hide notes
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setNotesShown(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#123b30]/25 px-4 py-3 text-[13.5px] text-[#123b30]/70 hover:border-[#123b30]/50"
              >
                <Eye className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                {profile.notes ? "Show internal notes" : "Add internal notes"}
              </button>
            )}
          </Section>

          <section className="flex flex-col gap-2 border-t border-[#123b30]/10 pt-4 sm:flex-row sm:items-center">
            <label className="flex items-center gap-2 text-[13px] text-[#123b30]/70">
              Move to
              <select
                value={profile.tier}
                onChange={(e) => {
                  const tier = e.target.value as Tier;
                  set({ tier, stage: tier === "active" ? profile.stage ?? "Meeting" : profile.stage }, { text: `Moved to ${TIER_COPY[tier].label}.`, outcome: tier === "active" ? "positive" : "neutral" });
                }}
                className="h-10 rounded-xl border border-[#123b30]/15 bg-white px-2 text-[16px]"
              >
                {TIERS.map((t) => (
                  <option key={t} value={t}>
                    {TIER_COPY[t].label}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex flex-wrap gap-2 sm:ml-auto">
              <button
                type="button"
                onClick={onReport}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#b52336]/40 px-4 text-[13.5px] font-medium text-[#b52336] transition-colors hover:bg-[#b52336] hover:text-white"
              >
                <ShieldAlert className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" /> Report to the authorities
              </button>
              {confirmRemove ? (
                <span className="inline-flex items-center gap-1.5">
                  <button type="button" onClick={onRemove} className="h-10 rounded-xl bg-[#123b30] px-3 text-[13px] text-white">
                    Remove
                  </button>
                  <button type="button" onClick={() => setConfirmRemove(false)} className="h-10 rounded-xl px-3 text-[13px] text-[#123b30]/60">
                    Keep
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  aria-label={`Remove ${profile.name}`}
                  onClick={() => setConfirmRemove(true)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-[#123b30]/45 hover:bg-[#123b30]/5 hover:text-[#123b30]"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                </button>
              )}
            </div>
          </section>
          {profile.portalId ? <p className="text-[12px] text-[#123b30]/50">Client portal ID {profile.portalId}</p> : null}
        </div>
      ) : null}
    </li>
  );
}
