import mysql from "mysql2/promise";

// Each laptop's app talks only to its own local MySQL; replication moves the data.
export const pool = (globalThis.pool ??= mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3307),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: "deped_perf",
  connectionLimit: 5,
}));

// Runs a query and returns the rows with how long MySQL took, so pages can show the timing.
export async function timed(sql, args) {
  const t = performance.now();
  const [rows] = await pool.query(sql, args);
  return { rows, ms: Math.round(performance.now() - t) };
}
