import Link from "next/link";
import Icon from "@/components/Icon";
import Timing from "@/components/Timing";
import { timed } from "@/lib/db";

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
  const res = searched
    ? await timed(
        `SELECT e.beis_school_id, s.school_name, e.school_year, e.grade_level, e.sex, e.learners
         FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id
         WHERE ${where.join(" AND ")} ORDER BY e.school_year DESC, e.grade_level, e.sex LIMIT 100`,
        args
      )
    : null;
  return (
    <>
      <h1>Enrollments</h1>
      <p className="lede">Search the 15.8 million enrollment counts by school, year, grade and sex.</p>
      <form className="filters">
        <input className="grow" name="school" defaultValue={school} placeholder="School ID or name" aria-label="School" />
        <select name="year" defaultValue={year} aria-label="Year"><option value="">Any year</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</select>
        <select name="grade" defaultValue={grade} aria-label="Grade">
          <option value="">Any grade</option>
          {Array.from({ length: 13 }, (_, g) => <option key={g} value={g}>{g === 0 ? "Kindergarten" : `Grade ${g}`}</option>)}
        </select>
        <select name="sex" defaultValue={sex} aria-label="Sex"><option value="">Both sexes</option><option value="M">Male</option><option value="F">Female</option></select>
        <button><Icon name="search" size={16} /> Search</button>
      </form>
      {!res ? (
        <div className="panel empty"><b>Pick at least one filter.</b>A year and grade together is a good first try.</div>
      ) : (
        <>
          <p className="muted">{res.rows.length} row(s) shown, at most 100 · <Timing ms={res.ms} /></p>
          <div className="panel tablewrap">
            {res.rows.length === 0 ? (
              <div className="empty"><b>No records match.</b>Loosen a filter.</div>
            ) : (
              <table>
                <thead><tr><th>School</th><th className="n">Year</th><th>Grade</th><th>Sex</th><th className="n">Learners</th></tr></thead>
                <tbody>
                  {res.rows.map((r, i) => (
                    <tr key={i}>
                      <td><Link href={`/school/${r.beis_school_id}`}>{r.school_name}</Link></td>
                      <td className="n">{r.school_year}</td><td>{r.grade_level === 0 ? "K" : r.grade_level}</td><td>{r.sex}</td>
                      <td className="n">{r.learners.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </>
  );
}
