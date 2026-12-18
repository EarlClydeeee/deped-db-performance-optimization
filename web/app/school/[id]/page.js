import { notFound } from "next/navigation";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

const GRADES = Array.from({ length: 13 }, (_, g) => g);

export default async function School({ params }) {
  const { id } = await params;
  const [[s]] = await pool.query("SELECT * FROM schools WHERE beis_school_id = ?", [id]);
  if (!s) notFound();
  const [rows] = await pool.query(
    "SELECT school_year, grade_level, SUM(learners) AS learners FROM enrollments WHERE beis_school_id = ? GROUP BY school_year, grade_level",
    [id]
  );
  const years = [...new Set(rows.map((r) => r.school_year))].sort();
  const cell = (y, g) => rows.find((r) => r.school_year === y && r.grade_level === g)?.learners ?? "";
  return (
    <>
      <h1>{s.school_name}</h1>
      <p>
        {s.beis_school_id} · {s.street_address} · {s.barangay}, {s.municipality} · {s.division}, {s.region}
        <br />{s.sector} · {s.settlement_type} · {s.school_subclassification}
      </p>
      <h2>Learners by year and grade (boys + girls)</h2>
      {years.length === 0 ? (
        <p className="muted">No enrollment records.</p>
      ) : (
        <table>
          <thead><tr><th>Year</th>{GRADES.map((g) => <th key={g} className="n">{g === 0 ? "K" : g}</th>)}</tr></thead>
          <tbody>
            {years.map((y) => (
              <tr key={y}><td>{y}</td>{GRADES.map((g) => <td key={g} className="n">{cell(y, g)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="muted">Enrollment numbers are synthetic.</p>
    </>
  );
}
