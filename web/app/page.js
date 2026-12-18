import Link from "next/link";
import Icon from "@/components/Icon";
import Timing from "@/components/Timing";
import { timed } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Overview() {
  const { rows, ms } = await timed(
    `SELECT region, COUNT(*) AS n, SUM(sector = 'public') AS pub, SUM(sector = 'private') AS pri
     FROM schools GROUP BY region ORDER BY n DESC`
  );
  const total = rows.reduce((a, r) => a + r.n, 0);
  const max = Math.max(...rows.map((r) => r.n), 1);
  return (
    <>
      <h1>Overview</h1>
      <p className="lede">
        {total.toLocaleString()} schools in {rows.length} regions, from the DepEd school directory. Each laptop keeps its own copy, and new entries sync to the others.
      </p>
      <form action="/schools" className="filters">
        <input className="grow" name="q" placeholder="Find a school by name, municipality, division or region" aria-label="Search schools" />
        <button><Icon name="search" size={16} /> Search</button>
      </form>
      <h2>Schools by region <Timing ms={ms} /></h2>
      <div className="panel tablewrap">
        <table>
          <thead><tr><th>Region</th><th className="n">Schools</th><th>Share</th><th className="n">Public</th><th className="n">Private</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.region}>
                <td><Link href={`/schools?region=${encodeURIComponent(r.region)}`}>{r.region}</Link></td>
                <td className="n">{r.n.toLocaleString()}</td>
                <td><span className="bar"><i style={{ width: `${(r.n / max) * 100}%` }} /></span></td>
                <td className="n">{Number(r.pub).toLocaleString()}</td>
                <td className="n">{Number(r.pri).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
