import type { RetentionConfig } from "@mastra/core/storage";
import { PostgresStoreVNext } from "@mastra/pg";

// Only enforced when `make mastra-prune-observability` runs; Mastra never prunes on its own.
export const observabilityRetention = {
  observability: {
    spans: { maxAge: "30d" },
    metrics: { maxAge: "30d" },
    logs: { maxAge: "14d" },
    scores: { maxAge: "90d" },
    feedback: { maxAge: "90d" },
  },
} satisfies RetentionConfig;

// vNext observability (traces, logs, metrics, scores, feedback) lives on its own Postgres instance.
export const storage = new PostgresStoreVNext({
  id: "mastra-storage",
  connectionString: process.env.DATABASE_URL ?? "",
  observability: {
    connectionString: process.env.OBSERVABILITY_DATABASE_URL ?? "",
  },
  retention: observabilityRetention,
});
