import postgres from "postgres";

let db: ReturnType<typeof postgres> | undefined;

export function getDb() {
  if (db) return db;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is missing");
  }

  // Supabase's transaction pooler is suitable for short-lived API requests.
  db = postgres(connectionString, {
    max: 1,
    prepare: false,
    ssl: "require",
    idle_timeout: 20,
    query_timeout: 30,
  });
  return db;
}
