import { cookies } from "next/headers";
import type { PipelineEntry } from "@/lib/client-portal";
import { entrySchema } from "@/lib/client-registry";
import { CONTROL_COOKIE, verifySessionToken } from "@/lib/control/auth";
import { cleanPatch, readTradeEdits, saveTradeEdit, sameRef, type TradePatch } from "@/lib/control/trade-edits";
import { clientByKey, refOf } from "@/lib/portal-server";
import { storeAvailable } from "@/lib/store";

/**
 * Editing a counterparty from the Staff Portal. Signed-in staff only.
 *
 *   POST   { key, ref, patch }    change the fields given; a field sent as null is taken back out
 *   POST   { key, ref, reset }    drop every edit for that trade and show it as the registry has it
 *
 * The patch is laid over the trade AS THE REGISTRY HAS IT — not over the last saved version — so the
 * edits stay a short list of differences and a trade can always be put back. Before anything is saved
 * the result is checked against the registry's own schema, so a bad edit cannot break a record; the
 * answer carries the trade as it will now be seen, for the console to show at once.
 *
 * Nothing confidential passes through this file: the client is named by the portal key, never by the
 * fingerprint, and the records themselves stay on the server.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = { key?: unknown; ref?: unknown; patch?: unknown; reset?: unknown };

/** Field names as the portal shows them, so a refusal names the box the operator typed in. */
const LABELS: Record<string, string> = {
  counterparty: "The short name",
  company: "The legal name",
  country: "The country",
  city: "The city",
  address: "The headquarters",
  website: "The website",
  registration: "The registration",
  about: "About them",
  side: "Their side",
  products: "The products",
  quantity: "The quantity",
  term: "The term",
  stage: "The stage",
  status: "The status",
  tone: "How it reads",
  detail: "What is happening",
  reason: "Why it is pending",
  action: "The action needed",
  next: "The stage expected next",
  eta: "The expected date",
  updated: "The last-updated date",
  "contact.name": "The contact's name",
  "contact.title": "The contact's title",
};

export async function POST(request: Request) {
  if (!(await verifySessionToken((await cookies()).get(CONTROL_COOKIE)?.value))) {
    return Response.json({ status: "denied" }, { status: 401 });
  }
  if (!storeAvailable()) return Response.json({ status: "unavailable" }, { status: 503 });

  const body = (await request.json().catch(() => null)) as Body | null;
  const key = typeof body?.key === "string" ? body.key : "";
  const ref = typeof body?.ref === "string" ? body.ref : "";
  if (!key || !ref) return Response.json({ status: "invalid" }, { status: 400 });

  const client = clientByKey(key);
  if (!client) return Response.json({ status: "invalid" }, { status: 400 });
  const index = client.record.pipeline?.findIndex((e, i) => sameRef(refOf(e, i), ref)) ?? -1;
  const base = index >= 0 ? client.record.pipeline?.[index] : undefined;
  if (!base) return Response.json({ status: "invalid" }, { status: 404 });
  const canonical = refOf(base, index);

  if (body?.reset === true) {
    try {
      await saveTradeEdit(client.fingerprint, canonical, null);
    } catch (error) {
      console.error("Could not clear a counterparty's edits", error);
      return Response.json({ status: "error" }, { status: 500 });
    }
    return Response.json({ status: "ok", entry: { ...base, ref: canonical } satisfies PipelineEntry, edited: false });
  }

  const patch = cleanPatch(body?.patch);
  if (!Object.keys(patch).length) return Response.json({ status: "invalid" }, { status: 400 });

  // what the trade becomes: the registry's own version, the edits already kept, then this change
  const kept = (await readTradeEdits(0))[client.fingerprint] ?? {};
  const previous = Object.entries(kept).find(([r]) => sameRef(r, canonical))?.[1] ?? {};
  const wanted = { ...previous, ...patch };
  const merged: Record<string, unknown> = { ...base };
  for (const [field, value] of Object.entries(wanted)) {
    if (value === null) delete merged[field];
    else merged[field] = value;
  }

  /**
   * The differences that are actually left. A field typed back to what the registry says — or a
   * "remove this" on a field the registry never had — stops being an edit at all, so a trade that
   * has been put back by hand ends up as clean as one that was reset, and never claims to be edited.
   */
  const effective: TradePatch = {};
  const was = base as Record<string, unknown>;
  for (const [f, v] of Object.entries(wanted)) {
    const same = v === null ? was[f] === undefined : JSON.stringify(v) === JSON.stringify(was[f]);
    if (!same) effective[f] = v;
  }
  const parsed = entrySchema.safeParse(merged);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const field = first?.path.join(".");
    const name = (field && LABELS[field]) || field || "the trade";
    return Response.json({ status: "rejected", reason: first ? `${name} does not fit the record: ${first.message}` : "That change does not fit the record." }, { status: 400 });
  }

  try {
    await saveTradeEdit(client.fingerprint, canonical, effective);
  } catch (error) {
    console.error("Could not save a counterparty's edits", error);
    return Response.json({ status: "error" }, { status: 500 });
  }
  return Response.json({ status: "ok", entry: { ...(parsed.data as PipelineEntry), ref: canonical }, edited: Object.keys(effective).length > 0 });
}
