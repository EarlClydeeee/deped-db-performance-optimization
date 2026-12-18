"use client";
import { useActionState } from "react";
import { addSchool } from "./actions";

const FIELDS = [["beis_school_id", "School ID"], ["school_name", "School name"], ["region", "Region"], ["division", "Division"], ["district", "District"], ["municipality", "Municipality"]];

export default function AddForm() {
  const [state, action, pending] = useActionState(addSchool, {});
  return (
    <form action={action} className="formgrid">
      {state.error && <div className="err" role="alert">{state.error}</div>}
      {FIELDS.map(([k, label]) => (
        <label key={k}>{label}<input name={k} defaultValue={state.v?.[k] ?? ""} required={k.startsWith("beis") || k === "school_name"} /></label>
      ))}
      <label>Sector
        <select name="sector" defaultValue={state.v?.sector || "public"}><option>public</option><option>private</option><option>suc_luc</option></select>
      </label>
      <button disabled={pending}>{pending ? "Saving…" : "Save"}</button>
    </form>
  );
}
