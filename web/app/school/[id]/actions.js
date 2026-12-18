"use server";
import { revalidatePath } from "next/cache";
import { pool } from "@/lib/db";

export async function addEnrollment(_prev, form) {
  const id = String(form.get("id"));
  const year = Number(form.get("school_year")), grade = Number(form.get("grade_level")), sex = String(form.get("sex"));
  const learners = Number(form.get("learners"));
  if (!Number.isInteger(learners) || learners < 0) return { error: "Learners must be a whole number, 0 or more." };
  if (!(sex === "M" || sex === "F") || !Number.isInteger(grade) || grade < 0 || grade > 12 || !Number.isInteger(year)) return { error: "Check the year, grade and sex." };
  try {
    // No unique key on purpose (see schema), so check for a duplicate here.
    const [dup] = await pool.query("SELECT 1 FROM enrollments WHERE beis_school_id = ? AND school_year = ? AND grade_level = ? AND sex = ? LIMIT 1", [id, year, grade, sex]);
    if (dup.length) return { error: "That school, year, grade and sex already has a record." };
    await pool.query("INSERT INTO enrollments (beis_school_id, school_year, grade_level, sex, learners) VALUES (?,?,?,?,?)", [id, year, grade, sex, learners]);
  } catch (e) {
    // e.g. a replication conflict: the write was rolled back, so retrying is safe
    return { error: `The write was rejected (${e.code ?? "error"}). Please press Save to try again.` };
  }
  revalidatePath(`/school/${id}`);
  return { ok: "Saved. It will appear on the other laptops through replication." };
}
