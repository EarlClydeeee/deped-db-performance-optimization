import Link from "next/link";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

const YEARS = Array.from({ length: 10 }, (_, i) => 2025 - i);

export default async function Enrollments({ searchParams }) {
  const { school = "", year = "", grade = "", sex = "" } = await searchParams;
  const where = [], args = [];
  if (school) { where.push("(s.beis_school_id = ? OR s.school_name LIKE ?)"); args.push(school, `%${school}%`); }
  if (year) { where.push("e.school_year = ?"); args.push(Number(year)); }
  if (grade) { where.push("e.grade_level = ?"); args.push(Number(grade)); }
  if (sex === "M" || sex === "F") { where.push("e.sex = ?"); args.push(sex); }
  const searched = where.length > 0;
  let rows = [], ms = 0;
  if (searched) {
    const t = Date.now();
    [rows] = await pool.query(
      `SELECT e.beis_school_id, s.school_name, e.school_year, e.grade_level, e.sex, e.learners
       FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id
       WHERE ${where.join(" AND ")} ORDER BY e.school_year DESC, e.grade_level, e.sex LIMIT 100`,
      args
    );
    ms = Date.now() - t;
  }
  return (
    <>
      <h1>Enrollment search</h1>
      <form>
        <input name="school" defaultValue={school} placeholder="School ID or name" />{" "}
        <select name="year" defaultValue={year}><option value="">Any year</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</select>{" "}
        <select name="grade" defaultValue={grade}>
          <option value="">Any grade</option>
          {Array.from({ length: 13 }, (_, g) => <option key={g} value={g}>{g === 0 ? "Kindergarten" : `Grade ${g}`}</option>)}
        </select>{" "}
        <select name="sex" defaultValue={sex}><option value="">Both sexes</option><option value="M">Male</option><option value="F">Female</option></select>{" "}
        <button>Search</button>
      </form>
      <p className="muted">
        {searched ? `${rows.length} row(s) shown (max 100). Query took ${ms} ms.` : "Choose at least one filter."} Enrollment numbers are synthetic.
      </p>
      {searched && (
        <table>
          <thead><tr><th>School</th><th>Year</th><th>Grade</th><th>Sex</th><th className="n">Learners</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td><Link href={`/school/${r.beis_school_id}`}>{r.school_name}</Link></td>
                <td>{r.school_year}</td><td>{r.grade_level === 0 ? "K" : r.grade_level}</td><td>{r.sex}</td>
                <td className="n">{r.learners}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
