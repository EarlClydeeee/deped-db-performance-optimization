import Link from "next/link";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }) {
  const { q = "" } = await searchParams;
  const like = `%${q}%`;
  const [rows] = q
    ? await pool.query(
        `SELECT beis_school_id, school_name, municipality, division, region FROM schools
         WHERE school_name LIKE ? OR municipality LIKE ? OR division LIKE ? OR region LIKE ?
         ORDER BY school_name LIMIT 100`,
        [like, like, like, like]
      )
    : await pool.query(
        "SELECT beis_school_id, school_name, municipality, division, region FROM schools ORDER BY beis_school_id DESC LIMIT 25"
      );
  return (
    <>
      <h1>Schools</h1>
      <form>
        <input name="q" defaultValue={q} placeholder="Name, municipality, division or region" size={45} />{" "}
        <button>Search</button>
      </form>
      <p className="muted">{q ? `${rows.length} result(s) (max 100)` : "Latest 25 schools. Search to find others."}</p>
      <table>
        <thead><tr><th>ID</th><th>Name</th><th>Municipality</th><th>Division</th><th>Region</th></tr></thead>
        <tbody>
          {rows.map((s) => (
            <tr key={s.beis_school_id}>
              <td>{s.beis_school_id}</td>
              <td><Link href={`/school/${s.beis_school_id}`}>{s.school_name}</Link></td>
              <td>{s.municipality}</td><td>{s.division}</td><td>{s.region}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
