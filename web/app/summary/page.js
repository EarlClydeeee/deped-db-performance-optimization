import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

const YEARS = Array.from({ length: 10 }, (_, i) => 2025 - i);

export default async function Summary({ searchParams }) {
  const { year = "2025" } = await searchParams;
  const y = YEARS.includes(Number(year)) ? Number(year) : 2025;
  const t = Date.now();
  const [rows] = await pool.query(
    `SELECT s.region, SUM(e.learners) AS learners FROM enrollments e
     JOIN schools s ON s.beis_school_id = e.beis_school_id
     WHERE e.school_year = ? GROUP BY s.region ORDER BY s.region`,
    [y]
  );
  const ms = Date.now() - t;
  return (
    <>
      <h1>Learners per region</h1>
      <form>
        <select name="year" defaultValue={y}>{YEARS.map((v) => <option key={v}>{v}</option>)}</select>{" "}
        <button>Show</button>
      </form>
      <p className="muted">Query took {ms} ms. Enrollment numbers are synthetic.</p>
      <table>
        <thead><tr><th>Region</th><th className="n">Learners</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.region}><td>{r.region}</td><td className="n">{Number(r.learners).toLocaleString()}</td></tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
