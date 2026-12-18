import Link from "next/link";
import Timing from "@/components/Timing";
import { timed } from "@/lib/db";

export const dynamic = "force-dynamic";
const YEARS = Array.from({ length: 10 }, (_, i) => 2025 - i);

export default async function Summary({ searchParams }) {
  const { year = "2025" } = await searchParams;
  const y = YEARS.includes(Number(year)) ? Number(year) : 2025;
  const { rows, ms } = await timed(
    `SELECT s.region, SUM(e.learners) AS learners FROM enrollments e
     JOIN schools s ON s.beis_school_id = e.beis_school_id
     WHERE e.school_year = ? GROUP BY s.region ORDER BY learners DESC`,
    [y]
  );
  const total = rows.reduce((a, r) => a + Number(r.learners), 0);
  const max = Math.max(...rows.map((r) => Number(r.learners)), 1);
  return (
    <>
      <h1>Learners per region</h1>
      <p className="lede">Total learners enrolled in school year {y}, by region. <Timing ms={ms} /></p>
      <div className="tabs" role="navigation" aria-label="School year">
        {YEARS.map((v) => <Link key={v} href={`/summary?year=${v}`} aria-current={v === y ? "page" : undefined}>{v}</Link>)}
      </div>
      <div className="panel tablewrap">
        <table>
          <thead><tr><th>Region</th><th className="n">Learners</th><th>Share</th><th className="n">%</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.region}>
                <td>{r.region}</td>
                <td className="n">{Number(r.learners).toLocaleString()}</td>
                <td><span className="bar"><i style={{ width: `${(Number(r.learners) / max) * 100}%` }} /></span></td>
                <td className="n">{((Number(r.learners) / total) * 100).toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td>All regions</td><td className="n">{total.toLocaleString()}</td><td /><td /></tr></tfoot>
        </table>
      </div>
    </>
  );
}
