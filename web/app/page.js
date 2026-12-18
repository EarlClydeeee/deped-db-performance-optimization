import Link from "next/link";
import Pager from "@/components/Pager";
import SearchBar from "@/components/SearchBar";
import Timing from "@/components/Timing";
import { timed } from "@/lib/db";

export const dynamic = "force-dynamic";
const PER = 20;

async function searchSchools(q, page) {
  const like = `%${q}%`;
  const w = "WHERE school_name LIKE ? OR municipality LIKE ? OR division LIKE ? OR region LIKE ?";
  const args = [like, like, like, like];
  const total = (await timed(`SELECT COUNT(*) AS n FROM schools ${w}`, args)).rows[0].n;
  const pages = Math.max(1, Math.ceil(total / PER));
  const p = Math.min(Math.max(1, Number(page) || 1), pages);
  const { rows, ms } = await timed(
    `SELECT beis_school_id, school_name, municipality, division, region FROM schools ${w} ORDER BY school_name LIMIT ? OFFSET ?`,
    [...args, PER, (p - 1) * PER]
  );
  return { rows, ms, total, p, pages };
}

async function searchEnrollments({ q, year, grade, sex }) {
  const where = [], args = [];
  if (q) { where.push("(s.beis_school_id = ? OR s.school_name LIKE ?)"); args.push(q, `%${q}%`); }
  if (year) { where.push("e.school_year = ?"); args.push(Number(year)); }
  if (grade) { where.push("e.grade_level = ?"); args.push(Number(grade)); }
  if (sex === "M" || sex === "F") { where.push("e.sex = ?"); args.push(sex); }
  if (!where.length) return null;
  return timed(
    `SELECT e.beis_school_id, s.school_name, e.school_year, e.grade_level, e.sex, e.learners
     FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id
     WHERE ${where.join(" AND ")} ORDER BY e.school_year DESC, e.grade_level, e.sex LIMIT 100`,
    args
  );
}

export default async function Home({ searchParams }) {
  const sp = await searchParams;
  const { q = "", year = "", grade = "", sex = "", page = "1" } = sp;
  const scope = sp.scope === "enrollments" ? "enrollments" : "schools";
  const enr = scope === "enrollments" ? await searchEnrollments({ q, year, grade, sex }) : null;
  const sch = scope === "schools" && q ? await searchSchools(q, page) : null;
  const searched = Boolean(enr || sch);
  return (
    <div className={searched ? "home searched" : "home"}>
      {!searched && <h1 className="hero">Find any school<br />in the Philippines.</h1>}
      <SearchBar key={scope + q} initial={{ scope, q, year, grade, sex }} />
      {sch && (
        <section aria-live="polite">
          <p className="count">{sch.total.toLocaleString()} {sch.total === 1 ? "school" : "schools"} <Timing ms={sch.ms} /></p>
          {sch.rows.length === 0 ? (
            <p className="none">No schools match “{q}”. Try a shorter name.</p>
          ) : (
            <ul className="results">
              {sch.rows.map((s, i) => (
                <li key={s.beis_school_id} style={{ "--i": i }}>
                  <Link href={`/school/${s.beis_school_id}`}>
                    <span className="name">{s.school_name}</span>
                    <span className="sub">{[s.municipality, s.division, s.region].filter(Boolean).join(" · ")}</span>
                  </Link>
                  <span className="id">{s.beis_school_id}</span>
                </li>
              ))}
            </ul>
          )}
          <Pager path="/" params={{ q }} page={sch.p} pages={sch.pages} />
        </section>
      )}
      {scope === "enrollments" && !enr && <p className="hint">Search a school, or pick a year and grade.</p>}
      {enr && (
        <section aria-live="polite">
          <p className="count">{enr.rows.length} {enr.rows.length === 1 ? "record" : "records"}{enr.rows.length === 100 ? " (first 100)" : ""} <Timing ms={enr.ms} /></p>
          {enr.rows.length === 0 ? (
            <p className="none">No records match. Loosen a filter.</p>
          ) : (
            <table className="plain">
              <thead><tr><th>School</th><th className="n">Year</th><th>Grade</th><th>Sex</th><th className="n">Learners</th></tr></thead>
              <tbody>
                {enr.rows.map((r, i) => (
                  <tr key={i}>
                    <td><Link href={`/school/${r.beis_school_id}`}>{r.school_name}</Link></td>
                    <td className="n">{r.school_year}</td><td>{r.grade_level === 0 ? "K" : r.grade_level}</td><td>{r.sex}</td>
                    <td className="n">{r.learners.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
    </div>
  );
}
