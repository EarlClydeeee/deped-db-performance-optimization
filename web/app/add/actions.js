"use server";
import { redirect } from "next/navigation";
import { pool } from "@/lib/db";

const SECTORS = ["public", "private", "suc_luc"];
const INSERT = "INSERT INTO schools (beis_school_id, school_name, region, division, district, municipality, sector) VALUES (?,?,?,?,?,?,?)";

async function nextId() {
  const [[r]] = await pool.query("SELECT MAX(CAST(beis_school_id AS UNSIGNED)) AS m FROM schools WHERE beis_school_id REGEXP '^[0-9]{6}$'");
  return String((r.m ?? 99999) + 1);
}

export async function addSchool(_prev, form) {
  const v = Object.fromEntries(["beis_school_id", "school_name", "place", "region", "division", "district", "sector"].map((k) => [k, String(form.get(k) ?? "").trim()]));
  // The typed place is "MUNICIPALITY, Division" for a listed place; keep only the municipality part.
  const municipality = v.place.split(",")[0].trim().toUpperCase();
  if (!v.school_name) return { error: "Enter the school's name.", v };
  if (!municipality) return { error: "Choose a location from the list.", v };
  if (!v.region) return { error: "That place isn't in the list. Pick its region too.", v };
  if (!SECTORS.includes(v.sector)) v.sector = "public";

  const auto = !v.beis_school_id;
  let id = v.beis_school_id || (await nextId());
  for (let tries = 0; ; tries++) {
    try {
      await pool.query(INSERT, [id, v.school_name, v.region, v.division, v.district, municipality, v.sector]);
      break;
    } catch (e) {
      // Another laptop may have taken the same auto ID a moment ago: take the next one.
      if (e.code === "ER_DUP_ENTRY" && auto && tries < 3) { id = String(Number(id) + 1); continue; }
      if (e.code === "ER_DUP_ENTRY") return { error: `School ID ${id} already exists (maybe added on another laptop).`, v };
      // e.g. a replication certification conflict: the write was rolled back, so retrying is safe
      return { error: `The write was rejected (${e.code ?? "error"}). Please press Add school to try again.`, v };
    }
  }
  redirect(`/school/${id}`);
}
