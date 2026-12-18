"use client";
import { useActionState } from "react";
import { addEnrollment } from "./actions";

export default function EnrollForm({ id }) {
  const [state, action, pending] = useActionState(addEnrollment, {});
  return (
    <form action={action} className="formgrid wide">
      <input type="hidden" name="id" value={id} />
      {state.error && <div className="err" role="alert" style={{ gridColumn: "1 / -1" }}>{state.error}</div>}
      {state.ok && <div className="ok" role="status" style={{ gridColumn: "1 / -1" }}>{state.ok}</div>}
      <label>School year<input type="number" name="school_year" defaultValue={2026} min="2000" max="2100" required /></label>
      <label>Grade
        <select name="grade_level" defaultValue="1">
          {Array.from({ length: 13 }, (_, g) => <option key={g} value={g}>{g === 0 ? "Kindergarten" : `Grade ${g}`}</option>)}
        </select>
      </label>
      <label>Sex<select name="sex"><option value="M">Male</option><option value="F">Female</option></select></label>
      <label>Learners<input type="number" name="learners" min="0" required /></label>
      <div style={{ gridColumn: "1 / -1" }}><button disabled={pending}>{pending ? "Saving…" : "Save record"}</button></div>
    </form>
  );
}
