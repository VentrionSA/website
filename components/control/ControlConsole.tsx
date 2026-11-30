"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CirclePause,
  FileText,
  Handshake,
  Hourglass,
  LogOut,
  MapPin,
  Search,
  ShieldCheck,
  StickyNote,
  Truck,
  Users,
} from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { CONNECTIONS, STAGES, type Connection, type EventKind, type Stage, type Status } from "@/lib/control/data";

const DAY = 86_400_000;
const BY_URGENCY = [...CONNECTIONS].sort((a, b) => a.next.dueInDays - b.next.dueInDays);
const MARKET_COUNT = new Set(CONNECTIONS.flatMap((c) => c.sides.map((s) => s.market))).size;
const TZ = "Asia/Riyadh";

const STATUS_STYLE: Record<Status, { dot: string; chip: string; icon: typeof CircleCheck }> = {
  "On track": { dot: "bg-[#2f7a5b]", chip: "border-[#2f7a5b]/25 bg-[#2f7a5b]/[0.08] text-[#24604a]", icon: CircleCheck },
  "Awaiting counterpart": { dot: "bg-[#b9852c]", chip: "border-[#b9852c]/30 bg-[#b9852c]/[0.09] text-[#8a6320]", icon: Hourglass },
  "Action needed": { dot: "bg-burgundy", chip: "border-burgundy/30 bg-burgundy/[0.08] text-burgundy", icon: CircleAlert },
  "On hold": { dot: "bg-mist", chip: "border-line-strong bg-ivory/[0.04] text-mist", icon: CirclePause },
};

const KIND: Record<EventKind, { label: string; icon: typeof FileText }> = {
  meeting: { label: "Meeting", icon: Users },
  document: { label: "Documents", icon: FileText },
  diligence: { label: "Due diligence", icon: ShieldCheck },
  terms: { label: "Terms", icon: Handshake },
  agreement: { label: "Agreement", icon: FileText },
  delivery: { label: "Delivery", icon: Truck },
  note: { label: "Note", icon: StickyNote },
};

function useFormatters() {
  return useMemo(
    () => ({
      day: new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "numeric", month: "short" }),
      weekday: new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" }),
      full: new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    }),
    [],
  );
}

function ago(days: number) {
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

function dueLabel(days: number) {
  if (days < 0) return `Overdue by ${-days} day${days === -1 ? "" : "s"}`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
}

function dueTone(days: number) {
  if (days < 0) return "text-burgundy";
  if (days <= 1) return "text-[#8a6320]";
  return "text-mist";
}

function StatusChip({ status }: { status: Status }) {
  const style = STATUS_STYLE[status];
  const Icon = style.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium ${style.chip}`}>
      <Icon className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
      {status}
    </span>
  );
}

function StageTrack({ stage }: { stage: Stage }) {
  const at = STAGES.indexOf(stage);
  return (
    <div className="flex items-center gap-1" aria-label={`Stage ${at + 1} of ${STAGES.length}: ${stage}`}>
      {STAGES.map((s, i) => (
        <span key={s} className={`h-1 flex-1 rounded-full ${i < at ? "bg-[#2f7a5b]/70" : i === at ? "bg-burgundy" : "bg-ivory/10"}`} />
      ))}
    </div>
  );
}

/** One connection in full: the two sides, what happened, the next step, and the history. */
function Detail({ c, now }: { c: Connection; now: number }) {
  const f = useFormatters();
  const latest = c.history[0];
  return (
    <div>
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] tracking-[0.12em] text-mist">{c.id}</p>
          <h2 className="mt-1 font-serif text-[1.7rem] font-medium leading-tight text-ivory sm:text-[2rem]">{c.name}</h2>
        </div>
        <StatusChip status={c.status} />
      </div>

      <div className="mt-4">
        <StageTrack stage={c.stage} />
        <div className="mt-2 flex justify-between font-sans text-[10.5px] uppercase tracking-[0.14em] text-mist">
          <span>{STAGES[0]}</span>
          <span className="text-burgundy">{c.stage}</span>
          <span>{STAGES[STAGES.length - 1]}</span>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {c.sides.map((side) => (
          <div key={side.party} className="rounded-2xl border border-line bg-white/50 px-4 py-3.5">
            <p className="font-sans text-[10.5px] uppercase tracking-[0.16em] text-mist">{side.role}</p>
            <p className="mt-1 text-[15px] font-medium text-ivory">{side.party}</p>
            <p className="mt-1 flex items-center gap-1.5 text-[13px] text-mist">
              <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              {side.market}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <section className="rounded-2xl border border-line bg-white/60 p-4">
          <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ivory">What happened</p>
          <p className="mt-2 text-[15px] leading-snug text-ivory">{latest.text}</p>
          <p className="mt-2 text-[12.5px] text-mist">
            {ago(latest.daysAgo)} · {f.day.format(new Date(now - latest.daysAgo * DAY))}, {latest.time} · {latest.by}
          </p>
        </section>
        <section className="rounded-2xl border border-burgundy/25 bg-burgundy/[0.05] p-4">
          <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] text-burgundy">Next step</p>
          <p className="mt-2 text-[15px] leading-snug text-ivory">{c.next.text}</p>
          <p className={`mt-2 flex flex-wrap items-center gap-x-2 text-[12.5px] ${dueTone(c.next.dueInDays)}`}>
            <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            {dueLabel(c.next.dueInDays)} · {f.weekday.format(new Date(now + c.next.dueInDays * DAY))}
            <span className="text-mist">· Owner: {c.next.owner}</span>
          </p>
        </section>
      </div>

      {c.note ? (
        <p className="mt-3 flex gap-2 rounded-2xl border border-line bg-white/40 px-4 py-3 text-[13.5px] text-mist">
          <StickyNote className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          {c.note}
        </p>
      ) : null}

      <section className="mt-7">
        <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] text-ivory">History</p>
        <ol className="relative mt-4 space-y-5 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-line-strong">
          {c.history.map((event, i) => {
            const kind = KIND[event.kind];
            const Icon = kind.icon;
            return (
              <li key={`${event.daysAgo}-${event.time}`} className="relative flex gap-4">
                <span
                  className={`relative z-10 flex h-[31px] w-[31px] shrink-0 items-center justify-center rounded-full border ${
                    i === 0 ? "border-burgundy/40 bg-[#fbf3f2] text-burgundy" : "border-line-strong bg-ink text-mark"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0 pt-0.5">
                  <p className="text-[14.5px] leading-snug text-ivory">{event.text}</p>
                  <p className="mt-1 text-[12px] text-mist">
                    {kind.label} · {f.day.format(new Date(now - event.daysAgo * DAY))}, {event.time} · {event.by}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

/**
 * Ventrion Control: the seven connections at a glance (what happened, what is next and
 * when), a pipeline of stages, and the full history of whichever connection is open.
 * `now` comes from the server so both renders agree; dates are shown in Riyadh time.
 */
export function ControlConsole({ now }: { now: number }) {
  const router = useRouter();
  const f = useFormatters();
  const [selected, setSelected] = useState(BY_URGENCY[0].id);
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState<Stage | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [clock, setClock] = useState("");
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false });
    const tick = () => setClock(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CONNECTIONS.filter((c) => (!stage || c.stage === stage) && (!status || c.status === status))
      .filter((c) => !q || [c.id, c.name, c.next.text, ...c.sides.flatMap((s) => [s.party, s.market]), ...c.history.map((h) => h.text)].join(" ").toLowerCase().includes(q))
      .sort((a, b) => a.next.dueInDays - b.next.dueInDays);
  }, [query, stage, status]);

  const open = CONNECTIONS.find((c) => c.id === selected) ?? CONNECTIONS[0];

  const stats = useMemo(() => {
    const dueWeek = CONNECTIONS.filter((c) => c.next.dueInDays >= 0 && c.next.dueInDays <= 7).length;
    const overdue = CONNECTIONS.filter((c) => c.next.dueInDays < 0).length;
    const action = CONNECTIONS.filter((c) => c.status === "Action needed" || c.next.dueInDays <= 0).length;
    const withCounterparts = CONNECTIONS.filter((c) => !["KTK", "Ventrion"].includes(c.next.owner)).length;
    return [
      { label: "Active connections", value: CONNECTIONS.length, note: `Across ${MARKET_COUNT} markets` },
      { label: "Next steps this week", value: dueWeek, note: "Due in the next 7 days" },
      { label: "Needs you now", value: action, note: overdue ? `${overdue} overdue` : "Nothing overdue", alert: action > 0 },
      { label: "With counterparts", value: withCounterparts, note: "Waiting on the other side" },
    ];
  }, []);

  async function signOut() {
    setLeaving(true);
    await fetch("/api/control/session", { method: "DELETE" }).catch(() => undefined);
    router.refresh();
  }

  return (
    <main id="main" className="min-h-[100svh] bg-ink text-ivory">
      {/* the bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0d241d] text-[#f4f0e6]">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-3 px-4 sm:px-6">
          <LogoMark className="h-7 w-auto text-[#f4f0e6]" />
          <p className="font-sans text-[12px] font-semibold uppercase tracking-[0.28em]">
            Ventrion <span className="text-[#9fd3bd]">Control</span>
          </p>
          <span className="ml-2 hidden items-center gap-1.5 rounded-full border border-[#9fd3bd]/25 bg-[#9fd3bd]/[0.08] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#9fd3bd] sm:inline-flex">
            <ShieldCheck className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
            Secure session
          </span>
          <span className="ml-auto hidden font-mono text-[11px] tracking-[0.1em] text-[#f4f0e6]/60 md:inline">
            {f.full.format(new Date(now))} · Riyadh {clock}
          </span>
          <button
            type="button"
            onClick={signOut}
            disabled={leaving}
            className="ml-auto inline-flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-1.5 text-[12px] text-[#f4f0e6]/85 transition-colors hover:border-white/35 hover:text-white md:ml-3"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            {leaving ? "Signing out" : "Sign out"}
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-4 pb-20 pt-8 sm:px-6 sm:pt-10">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div>
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-mist">In-house tracking</p>
            <h1 className="mt-2 font-serif text-[2.4rem] font-medium leading-none sm:text-[3rem]">
              Connections<span className="text-burgundy">.</span>
            </h1>
          </div>
          <p className="max-w-[44ch] pb-1 text-[14px] leading-relaxed text-mist">
            Every connection in one place: what happened, what happens next, and the full history.
          </p>
          <span className="ml-auto rounded-full border border-[#b9852c]/30 bg-[#b9852c]/[0.08] px-3 py-1 text-[11px] font-medium text-[#8a6320]">
            Sample data · replace with live records
          </span>
        </div>

        {/* at a glance */}
        <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className={`rounded-2xl border px-4 py-4 sm:px-5 ${s.alert ? "border-burgundy/30 bg-burgundy/[0.05]" : "border-line bg-white/55"}`}>
              <p className="font-sans text-[10.5px] uppercase tracking-[0.16em] text-mist">{s.label}</p>
              <p className={`mt-2 font-serif text-[2.4rem] font-medium leading-none [font-variant-numeric:lining-nums_tabular-nums] ${s.alert ? "text-burgundy" : "text-ivory"}`}>{s.value}</p>
              <p className="mt-1.5 text-[12.5px] text-mist">{s.note}</p>
            </div>
          ))}
        </div>

        {/* the pipeline: how many connections stand at each stage; select one to filter */}
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white/55 p-3 sm:p-4" data-lenis-prevent>
          <div className="grid min-w-[820px] grid-cols-7 gap-2">
            {STAGES.map((s, i) => {
              const at = CONNECTIONS.filter((c) => c.stage === s);
              const active = stage === s;
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStage(active ? null : s)}
                  className={`group relative flex flex-col items-start justify-start rounded-xl border px-3 py-3 text-left transition-colors ${
                    active ? "border-burgundy/40 bg-burgundy/[0.06]" : "border-transparent hover:border-line-strong hover:bg-ink"
                  }`}
                >
                  <p className="font-mono text-[10px] text-mist">0{i + 1}</p>
                  <p className="mt-1 whitespace-nowrap text-[13px] font-medium leading-tight text-ivory">{s}</p>
                  <div className="mt-3 flex items-center gap-1.5">
                    <span className={`font-serif text-[1.6rem] leading-none [font-variant-numeric:lining-nums_tabular-nums] ${at.length ? "text-ivory" : "text-mist/40"}`}>{at.length}</span>
                    <span className="flex flex-wrap gap-1">
                      {at.map((c) => (
                        <span key={c.id} title={`${c.id} · ${c.name}`} className={`h-2 w-2 rounded-full ${STATUS_STYLE[c.status].dot}`} />
                      ))}
                    </span>
                  </div>
                  {i < STAGES.length - 1 ? (
                    <ChevronRight className="absolute -right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-line-strong" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          {/* the list */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-full border border-line-strong bg-white/70 px-4">
                <Search className="h-4 w-4 text-mist" strokeWidth={1.75} aria-hidden="true" />
                <span className="sr-only">Search connections</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search parties, markets, events"
                  className="h-10 w-full bg-transparent text-[14px] text-ivory outline-none placeholder:text-mist/70"
                />
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(STATUS_STYLE) as Status[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={status === s}
                    onClick={() => setStatus(status === s ? null : s)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition-colors ${
                      status === s ? "border-ivory bg-ivory text-ink" : "border-line-strong bg-white/50 text-mist hover:text-ivory"
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${STATUS_STYLE[s].dot}`} />
                    {s}
                  </button>
                ))}
              </div>
            </div>
            {stage || status || query ? (
              <p className="mt-3 text-[12.5px] text-mist">
                Showing {list.length} of {CONNECTIONS.length}
                <button type="button" onClick={() => { setStage(null); setStatus(null); setQuery(""); }} className="ml-2 text-burgundy underline-offset-2 hover:underline">
                  Clear filters
                </button>
              </p>
            ) : null}

            <ul className="mt-4 space-y-3">
              {list.map((c) => {
                const latest = c.history[0];
                const isOpen = c.id === open.id;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(c.id)}
                      aria-expanded={isOpen}
                      className={`w-full rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow] sm:p-5 ${
                        isOpen ? "border-ivory/40 bg-white shadow-[0_18px_40px_-28px_rgba(18,59,48,0.45)]" : "border-line bg-white/50 hover:border-line-strong hover:bg-white/75"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-[11px] tracking-[0.12em] text-mist">
                            {c.id} · {c.stage}
                          </p>
                          <p className="mt-1 truncate font-serif text-[1.3rem] font-medium leading-tight text-ivory">{c.name}</p>
                        </div>
                        <StatusChip status={c.status} />
                      </div>
                      <div className="mt-3">
                        <StageTrack stage={c.stage} />
                      </div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div>
                          <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-mist">What happened</p>
                          <p className="mt-1 line-clamp-2 text-[13.5px] leading-snug text-ivory">{latest.text}</p>
                          <p className="mt-1 text-[12px] text-mist">{ago(latest.daysAgo)}</p>
                        </div>
                        <div>
                          <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-burgundy">Next step</p>
                          <p className="mt-1 line-clamp-2 text-[13.5px] leading-snug text-ivory">{c.next.text}</p>
                          <p className={`mt-1 text-[12px] ${dueTone(c.next.dueInDays)}`}>
                            {dueLabel(c.next.dueInDays)} · {c.next.owner}
                          </p>
                        </div>
                      </div>
                    </button>
                    {/* phones and tablets: the open connection unfolds beneath its card */}
                    {isOpen ? (
                      <div className="mt-3 rounded-2xl border border-line bg-white/70 p-4 sm:p-6 lg:hidden">
                        <Detail c={c} now={now} />
                      </div>
                    ) : null}
                  </li>
                );
              })}
              {list.length === 0 ? <li className="rounded-2xl border border-dashed border-line-strong p-8 text-center text-[14px] text-mist">No connections match.</li> : null}
            </ul>
          </div>

          {/* large screens: the open connection beside the list */}
          <aside className="hidden lg:block">
            <div className="sticky top-20 rounded-3xl border border-line bg-white/70 p-6 shadow-[0_30px_80px_-50px_rgba(18,59,48,0.5)] xl:p-8">
              <Detail c={open} now={now} />
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
