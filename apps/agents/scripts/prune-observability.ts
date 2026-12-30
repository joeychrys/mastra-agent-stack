import { observabilityRetention, storage } from "../src/mastra/storage";

// Operator-only: run via `make mastra-prune-observability env=local|prod`. Never registered on
// the Mastra server, so it isn't reachable through the API or Studio.

for (const key of ["DATABASE_URL", "OBSERVABILITY_DATABASE_URL"]) {
  if (!process.env[key]) throw new Error(`${key} is not set`);
}

try {
  const observability = await storage.getStore("observability");
  if (!observability) throw new Error("Storage has no observability domain");

  // Prunes the observability domain directly: `storage.prune()` logs and skips failed domains
  // (built for unattended cron), which would make a failed run look like a no-op here.
  const results = await observability.prune(observabilityRetention.observability, {
    pauseMs: 25,
  });

  for (const r of results) {
    console.log(
      `${r.domain}.${r.table}: dropped ${r.deleted} rows${r.done ? "" : " (more remain — run again)"}`,
    );
  }
} finally {
  await storage.close();
}
