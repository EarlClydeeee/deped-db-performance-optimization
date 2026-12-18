"use server";
import { redirect } from "next/navigation";
import { pool } from "@/lib/db";

export async function addSchool(_prev, form) {
  const v = Object.fromEntries(["beis_school_id", "school_name", "region", "division", "district", "municipality", "sector"].map((k) => [k, String(form.get(k) ?? "").trim()]));
  if (!v.beis_school_id || !v.school_name) return { error: "School ID and name are required.", v };
  try {
    await pool.query(
      "INSERT INTO schools (beis_school_id, school_name, region, division, district, municipality, sector) VALUES (?,?,?,?,?,?,?)",
      [v.beis_school_id, v.school_name, v.region, v.division, v.district, v.municipality, v.sector]
    );
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") return { error: `School ID ${v.beis_school_id} already exists (maybe added on another laptop).`, v };
    // e.g. a replication certification conflict: the write was rolled back, so retrying is safe
    return { error: `The write was rejected (${e.code ?? "error"}). Please press Save to try again.`, v };
  }
  redirect(`/school/${v.beis_school_id}`);
}
