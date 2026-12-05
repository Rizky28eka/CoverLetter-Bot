import "server-only";
import pg from "pg";

// Kolom date dikembalikan apa adanya (YYYY-MM-DD) agar tidak bergeser zona waktu.
pg.types.setTypeParser(pg.types.builtins.DATE, (v) => v);

const globalForDb = globalThis as unknown as { pool?: pg.Pool };

function pool(): pg.Pool {
  if (!globalForDb.pool) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL belum diisi");
    globalForDb.pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
  }
  return globalForDb.pool;
}

export async function query<T extends pg.QueryResultRow>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await pool().query<T>(text, params)).rows;
}

export async function queryOne<T extends pg.QueryResultRow>(text: string, params: unknown[] = []): Promise<T | null> {
  return (await query<T>(text, params))[0] ?? null;
}

export async function transaction<T>(work: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
