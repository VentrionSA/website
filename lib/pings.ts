import { get, list, put } from "@vercel/blob";

/**
 * Expedite requests from the client portal ("pings"). Server only.
 *
 * Each ping is a small private JSON file in a Vercel Blob store (it needs the store's
 * BLOB_READ_WRITE_TOKEN). The Staff Portal lists them. Without a store, pings cannot be
 * kept and the client is told to contact Ventrion directly.
 */

export type Ping = { at: string; client: string; counterparty: string; stage: string; daysWaiting: number };

export const pingsAvailable = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

export async function savePing(ping: Ping) {
  await put(`pings/${ping.at.replace(/[:.]/g, "-")}.json`, JSON.stringify(ping), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: true,
  });
}

export async function listPings(limit = 50): Promise<Ping[]> {
  if (!pingsAvailable()) return [];
  try {
    const { blobs } = await list({ prefix: "pings/", limit: 200 });
    const latest = blobs.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime()).slice(0, limit);
    const pings = await Promise.all(
      latest.map(async (blob) => {
        const result = await get(blob.pathname, { access: "private" });
        if (!result || result.statusCode !== 200) return null;
        return JSON.parse(await new Response(result.stream).text()) as Ping;
      }),
    );
    return pings.filter((p): p is Ping => p !== null);
  } catch (error) {
    console.error("Could not read expedite requests", error);
    return [];
  }
}
