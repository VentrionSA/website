#!/usr/bin/env node
/**
 * Client IDs for the client portal ("Track your engagements").
 *
 *   node scripts/client-id.mjs new "Client name"              issue a new random Client ID and its registry entry
 *   node scripts/client-id.mjs new "Client name" --ends 4821  the same, with the ID ending in the given digits
 *   node scripts/client-id.mjs fingerprint <ID>               print the fingerprint of an existing ID
 *
 * Give the Client ID to the client privately. Add the printed entry to the
 * CLIENT_REGISTRY environment variable in Vercel (Production), or to a CLIENT_REGISTRY_<NAME>
 * variable (merged with it), then redeploy.
 * The registry holds only fingerprints, never the IDs themselves.
 */
import { createHash, randomInt } from "node:crypto";

const ALPHABET = "0123456789"; // IDs are digits only: VNTR-1234-5678-4821 (VNTR is prefilled in the portal)

const normalize = (raw) => raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
const fingerprint = (raw) => createHash("sha256").update(normalize(raw)).digest("hex");

function newId(ends) {
  const group = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `VNTR-${group()}-${group()}-${ends ?? group()}`;
}

const [command, ...args] = process.argv.slice(2);
const endsAt = args.indexOf("--ends");
const ends = endsAt >= 0 ? (args[endsAt + 1] ?? "").replace(/\D/g, "") : undefined;
const rest = endsAt >= 0 ? args.filter((_, i) => i !== endsAt && i !== endsAt + 1) : args;

if (command === "new" && ends !== undefined && ends.length !== 4) {
  console.log("--ends takes four digits, e.g. --ends 4821");
  process.exitCode = 1;
} else if (command === "new") {
  const id = newId(ends);
  const name = rest.join(" ").trim() || "Client name";
  const today = new Date().toISOString().slice(0, 10);
  const entry = {
    [fingerprint(id)]: {
      name,
      status: "Engagement open",
      stage: "Introductions in progress",
      updated: today,
      timeline: [{ date: today, label: "Engagement opened", done: true }],
    },
  };
  console.log(`Client ID (give this to the client privately):\n  ${id}\n`);
  console.log("Registry entry (merge into CLIENT_REGISTRY):");
  console.log(JSON.stringify(entry, null, 2));
} else if (command === "fingerprint" && rest[0]) {
  console.log(fingerprint(rest.join(" ")));
} else {
  console.log('Usage:\n  node scripts/client-id.mjs new "Client name" [--ends 4821]\n  node scripts/client-id.mjs fingerprint <ID>');
  process.exitCode = 1;
}
