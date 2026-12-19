"use client";
import { useEffect, useState } from "react";
import Segmented from "./Segmented";
import Dropdown from "./Dropdown";

const YEARS = Array.from({ length: 10 }, (_, i) => 2025 - i);

export default function SearchBar({ initial }) {
  const [scope, setScope] = useState(initial.scope);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ year: initial.year, grade: initial.grade, sex: initial.sex });
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v }));
  const enr = scope === "enrollments";
  // coming back with the browser's back button must not show a stale spinner
  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  return (
    <form action="/" className="search" onSubmit={() => setBusy(true)} aria-busy={busy}>
      <Segmented name="scope" label="Search in" value={scope} onChange={setScope} options={[["schools", "Schools"], ["enrollments", "Enrollments"]]} />
      <div className={busy ? "field busy" : "field"}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5" /></svg>
        <input
          name="q" defaultValue={initial.q} autoFocus autoComplete="off" aria-label="Search"
          placeholder={enr ? "School name or ID" : "School name, municipality, division or region"}
        />
        <button className={busy ? "busy" : ""}>{busy ? "Searching…" : "Search"}</button>
      </div>
      {enr && (
        <div className="opts">
          <Dropdown name="year" label="Year" value={f.year} onChange={set("year")} options={[["", "Any year"], ...YEARS.map((y) => [String(y), String(y)])]} />
          <Dropdown name="grade" label="Grade" value={f.grade} onChange={set("grade")} options={[["", "Any grade"], ...Array.from({ length: 13 }, (_, g) => [String(g), g === 0 ? "Kindergarten" : `Grade ${g}`])]} />
          <Dropdown name="sex" label="Sex" value={f.sex} onChange={set("sex")} options={[["", "Both sexes"], ["M", "Male"], ["F", "Female"]]} />
        </div>
      )}
    </form>
  );
}
