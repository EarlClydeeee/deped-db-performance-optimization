import { notFound } from "next/navigation";
import Timing from "@/components/Timing";
import { pool, timed } from "@/lib/db";
import EnrollForm from "./enroll-form";

export const dynamic = "force-dynamic";
const GRADES = Array.from({ length: 13 }, (_, g) => g);
const gradeName = (g) => (g === 0 ? "K" : g);

function Chart({ years }) {
  const max = Math.max(...years.map((y) => y.m + y.f), 1);
  const W = 640, H = 190, base = 160, bw = Math.min(46, (W - 20) / years.length - 10);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Total learners per school year">
      {years.map((y, i) => {
        const x = 10 + (i + 0.5) * ((W - 20) / years.length) - bw / 2;
        const hm = ((y.m) / max) * 120, hf = ((y.f) / max) * 120;
        return (
          <g key={y.year}>
            <rect x={x} y={base - hm} width={bw} height={hm} rx="2" fill="var(--accent)" />
            <rect x={x} y={base - hm - hf} width={bw} height={hf} rx="2" fill="var(--accent-mid)" />
            <text x={x + bw / 2} y={base - hm - hf - 6} textAnchor="middle" fontSize="11" fill="var(--ink)">{(y.m + y.f).toLocaleString()}</text>
            <text x={x + bw / 2} y={base + 16} textAnchor="middle" fontSize="11" fill="var(--muted)">{y.year}</text>
          </g>
        );
      })}
      <line x1="10" x2={W - 10} y1={base} y2={base} stroke="var(--line)" />
    </svg>
  );
}

export default async function School({ params }) {
  const { id } = await params;
  const [[s]] = await pool.query("SELECT * FROM schools WHERE beis_school_id = ?", [id]);
  if (!s) notFound();
  const { rows, ms } = await timed(
    "SELECT school_year, grade_level, sex, SUM(learners) AS learners FROM enrollments WHERE beis_school_id = ? GROUP BY school_year, grade_level, sex",
    [id]
  );
  const yearsList = [...new Set(rows.map((r) => r.school_year))].sort();
  const sum = (f) => rows.filter(f).reduce((a, r) => a + Number(r.learners), 0);
  const years = yearsList.map((y) => ({ year: y, m: sum((r) => r.school_year === y && r.sex === "M"), f: sum((r) => r.school_year === y && r.sex === "F") }));
  const cell = (y, g) => rows.filter((r) => r.school_year === y && r.grade_level === g).reduce((a, r) => a + Number(r.learners), 0);
  const facts = [
    ["School ID", s.beis_school_id], ["Address", s.street_address], ["Barangay", s.barangay], ["Municipality", s.municipality],
    ["Division", s.division], ["District", s.district], ["Region", s.region], ["Legislative district", s.legislative_district],
    ["Offering", s.modified_cultural_offering_classification],
  ];
  return (
    <>
      <h1>{s.school_name}</h1>
      <div className="meta">
        {[s.sector, s.settlement_type, s.school_subclassification].filter(Boolean).map((b) => <span key={b} className="badge">{b.replaceAll("_", " ")}</span>)}
      </div>
      <h2>Details</h2>
      <dl className="panel facts">
        {facts.map(([k, v]) => (v ? <div key={k}><dt>{k}</dt><dd>{v}</dd></div> : null))}
      </dl>
      <h2>Enrollment <Timing ms={ms} /></h2>
      {years.length === 0 ? (
        <div className="panel empty"><b>No enrollment records yet.</b>Add one below.</div>
      ) : (
        <div className="split">
          <div className="panel">
            <div className="chart"><Chart years={years} /></div>
            <div className="legend"><span><i style={{ background: "var(--accent)" }} />Male</span><span><i style={{ background: "var(--accent-mid)" }} />Female</span></div>
          </div>
          <div className="panel tablewrap" style={{ padding: "0 1.2rem" }}>
            <table>
              <thead><tr><th>Year</th>{GRADES.map((g) => <th key={g} className="n">{gradeName(g)}</th>)}</tr></thead>
              <tbody>
                {yearsList.slice().reverse().map((y) => (
                  <tr key={y}><td>{y}</td>{GRADES.map((g) => <td key={g} className="n">{cell(y, g) || "·"}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <h2>Add an enrollment record</h2>
      <details className="panel">
        <summary>New record for this school</summary>
        <EnrollForm id={id} />
      </details>
    </>
  );
}
