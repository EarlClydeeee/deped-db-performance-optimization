import Link from "next/link";
import Icon from "@/components/Icon";
import Pager from "@/components/Pager";
import Timing from "@/components/Timing";
import { timed } from "@/lib/db";

export const dynamic = "force-dynamic";
const PER = 25;
const SORTS = { name: "school_name", id: "beis_school_id", municipality: "municipality, school_name" };

export default async function Schools({ searchParams }) {
  const { q = "", region = "", sector = "", sort = "name", page = "1" } = await searchParams;
  const where = [], args = [];
  if (q) { where.push("(school_name LIKE ? OR municipality LIKE ? OR division LIKE ? OR region LIKE ?)"); args.push(...Array(4).fill(`%${q}%`)); }
  if (region) { where.push("region = ?"); args.push(region); }
  if (sector) { where.push("sector = ?"); args.push(sector); }
  const w = where.length ? "WHERE " + where.join(" AND ") : "";
  const order = SORTS[sort] ?? SORTS.name;
  const [regions, count] = await Promise.all([
    timed("SELECT DISTINCT region FROM schools ORDER BY region"),
    timed(`SELECT COUNT(*) AS n FROM schools ${w}`, args),
  ]);
  const total = count.rows[0].n;
  const pages = Math.max(1, Math.ceil(total / PER));
  const p = Math.min(Math.max(1, Number(page) || 1), pages);
  const list = await timed(
    `SELECT beis_school_id, school_name, municipality, division, region, sector FROM schools ${w} ORDER BY ${order} LIMIT ? OFFSET ?`,
    [...args, PER, (p - 1) * PER]
  );
  return (
    <>
      <h1>Schools</h1>
      <form className="filters">
        <input className="grow" name="q" defaultValue={q} placeholder="Name, municipality, division or region" aria-label="Search" />
        <select name="region" defaultValue={region} aria-label="Region">
          <option value="">All regions</option>
          {regions.rows.map((r) => <option key={r.region}>{r.region}</option>)}
        </select>
        <select name="sector" defaultValue={sector} aria-label="Sector">
          <option value="">All sectors</option><option value="public">Public</option><option value="private">Private</option><option value="suc_luc">SUC / LUC</option>
        </select>
        <select name="sort" defaultValue={sort} aria-label="Sort by">
          <option value="name">Sort: name</option><option value="municipality">Sort: municipality</option><option value="id">Sort: school ID</option>
        </select>
        <button><Icon name="search" size={16} /> Search</button>
      </form>
      <p className="muted">{total.toLocaleString()} schools · <Timing ms={list.ms} /></p>
      <div className="panel tablewrap">
        {list.rows.length === 0 ? (
          <div className="empty"><b>No schools match.</b>Try a shorter name, or clear a filter.</div>
        ) : (
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Municipality</th><th>Division</th><th>Region</th><th>Sector</th></tr></thead>
            <tbody>
              {list.rows.map((s) => (
                <tr key={s.beis_school_id}>
                  <td className="n">{s.beis_school_id}</td>
                  <td><Link href={`/school/${s.beis_school_id}`}>{s.school_name}</Link></td>
                  <td>{s.municipality}</td><td>{s.division}</td><td>{s.region}</td><td>{s.sector}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pager path="/schools" params={{ q, region, sector, sort: sort === "name" ? "" : sort }} page={p} pages={pages} />
    </>
  );
}
