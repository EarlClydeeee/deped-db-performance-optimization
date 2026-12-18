"use client";
import { useActionState, useState } from "react";
import { addSchool } from "./actions";
import Segmented from "@/components/Segmented";

const SECTORS = [["public", "Public"], ["private", "Private"], ["suc_luc", "SUC / LUC"]];

export default function AddForm({ places, regions }) {
  const [state, action, pending] = useActionState(addSchool, {});
  const v = state.v ?? {};
  const [place, setPlace] = useState(v.place ?? "");
  const match = places.find((p) => p.label.toLowerCase() === place.trim().toLowerCase());
  const unlisted = place.trim() !== "" && !match;

  return (
    <form action={action} className="formgrid addform">
      {state.error && <div className="err" role="alert">{state.error}</div>}

      <label>School name
        <input name="school_name" defaultValue={v.school_name ?? ""} placeholder="e.g. Balayong Elementary School" autoComplete="off" autoFocus required />
      </label>

      <div className="grp">
        <label>Location
          <input name="place" list="places" value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Start typing a municipality…" autoComplete="off" required />
        </label>
        <datalist id="places">
          {places.map((p) => <option key={p.label} value={p.label} label={p.region} />)}
        </datalist>
        {match && <p className="hint ok-hint">{match.region} · {match.division}</p>}
        {unlisted && (
          <div className="newplace">
            <p className="hint">Not in the list yet. Add its region and division:</p>
            <div className="two">
              <select name="region" defaultValue={v.region ?? ""} required aria-label="Region">
                <option value="" disabled>Region</option>
                {regions.map((r) => <option key={r}>{r}</option>)}
              </select>
              <input name="division" defaultValue={v.division ?? ""} placeholder="Division" aria-label="Division" />
            </div>
          </div>
        )}
        {match && <>
          <input type="hidden" name="region" value={match.region} />
          <input type="hidden" name="division" value={match.division} />
        </>}
      </div>

      <fieldset>
        <legend>Sector</legend>
        <Segmented name="sector" label="Sector" defaultValue={v.sector || "public"} options={SECTORS} />
      </fieldset>

      <details>
        <summary>More details (optional)</summary>
        <div className="more">
          <label>School ID<input name="beis_school_id" defaultValue={v.beis_school_id ?? ""} placeholder="Leave blank to assign the next free ID" inputMode="numeric" autoComplete="off" /></label>
          <label>District<input name="district" defaultValue={v.district ?? ""} autoComplete="off" /></label>
        </div>
      </details>

      <button disabled={pending}>{pending ? "Saving…" : "Add school"}</button>
    </form>
  );
}
