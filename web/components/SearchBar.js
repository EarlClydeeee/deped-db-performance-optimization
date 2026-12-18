"use client";
import { useEffect, useState } from "react";

const YEARS = Array.from({ length: 10 }, (_, i) => 2025 - i);

// A native select with a custom look. It gets "set" styling once a filter is chosen.
function Pick({ name, label, value, onChange, children }) {
  return (
    <select name={name} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={value ? "pick set" : "pick"}>
      {children}
    </select>
  );
}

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
      <div className="seg" role="radiogroup" aria-label="Search in">
        {[["schools", "Schools"], ["enrollments", "Enrollments"]].map(([v, label]) => (
          <label key={v}>
            <input type="radio" name="scope" value={v} checked={scope === v} onChange={() => setScope(v)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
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
          <Pick name="year" label="Year" value={f.year} onChange={set("year")}>
            <option value="">Any year</option>{YEARS.map((y) => <option key={y}>{y}</option>)}
          </Pick>
          <Pick name="grade" label="Grade" value={f.grade} onChange={set("grade")}>
            <option value="">Any grade</option>
            {Array.from({ length: 13 }, (_, g) => <option key={g} value={g}>{g === 0 ? "Kindergarten" : `Grade ${g}`}</option>)}
          </Pick>
          <Pick name="sex" label="Sex" value={f.sex} onChange={set("sex")}>
            <option value="">Both sexes</option><option value="M">Male</option><option value="F">Female</option>
          </Pick>
        </div>
      )}
    </form>
  );
}
