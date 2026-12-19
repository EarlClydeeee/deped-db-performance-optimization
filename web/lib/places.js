import { pool } from "@/lib/db";

// Existing municipality + division + region combinations, so the add form can fill all three from one pick.
// shortcut: cached in memory for 10 minutes, so a brand-new place shows up in the list a little later.
let cache = { at: 0, data: null };

export async function getPlaces() {
  if (cache.data && Date.now() - cache.at < 600_000) return cache.data;
  const [rows] = await pool.query(
    "SELECT municipality, division, region FROM schools WHERE municipality REGEXP '^[A-Za-z0-9(]' AND division REGEXP '^[A-Za-z0-9(]' GROUP BY region, division, municipality ORDER BY municipality, division"
  );
  const [regs] = await pool.query("SELECT region FROM schools GROUP BY region HAVING COUNT(*) >= 100 ORDER BY region");
  // Skip the stray region values in the source data (a handful of rows).
  const good = new Set(regs.map((r) => r.region));
  const seen = new Set();
  const places = rows.filter((r) => good.has(r.region)).map((r) => {
    let label = `${r.municipality}, ${r.division}`;
    if (seen.has(label)) label += ` (${r.region})`;
    seen.add(label);
    return { label, municipality: r.municipality, division: r.division, region: r.region };
  });
  cache = { at: Date.now(), data: { places, regions: regs.map((r) => r.region) } };
  return cache.data;
}
