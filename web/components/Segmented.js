"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

// Radio group drawn as a pill. A white thumb slides to the chosen option.
// Without JS (or before the first measure) the checked option draws its own background instead.
export default function Segmented({ name, label, options, value, defaultValue, onChange }) {
  const [inner, setInner] = useState(defaultValue ?? options[0][0]);
  const cur = value ?? inner;
  const root = useRef(null);
  const [thumb, setThumb] = useState(null);

  const measure = useCallback(() => {
    const el = root.current?.querySelector("input:checked")?.parentElement;
    if (el) setThumb({ x: el.offsetLeft, w: el.offsetWidth });
  }, []);

  useLayoutEffect(measure, [cur, measure]);
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    ro.observe(root.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <div ref={root} className={thumb ? "seg ready" : "seg"} role="radiogroup" aria-label={label}>
      {thumb && <i className="seg-thumb" style={{ width: thumb.w, transform: `translateX(${thumb.x}px)` }} />}
      {options.map(([v, text]) => (
        <label key={v}>
          <input type="radio" name={name} value={v} checked={cur === v} onChange={() => { setInner(v); onChange?.(v); }} />
          <span>{text}</span>
        </label>
      ))}
    </div>
  );
}
