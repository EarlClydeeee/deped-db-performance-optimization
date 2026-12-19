"use client";
import { useEffect, useId, useRef, useState } from "react";

// A listbox dropdown in place of the native <select>. It submits its value through a hidden input.
// options: [[value, text], ...]. The option with value "" is the "no filter" choice.
export default function Dropdown({ name, label, options, value, onChange }) {
  const id = useId();
  const root = useRef(null);
  const list = useRef(null);
  const [open, setOpen] = useState(false);
  const selected = Math.max(0, options.findIndex(([v]) => v === value));
  const [active, setActive] = useState(selected);

  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (!root.current.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const show = () => { setActive(selected); setOpen(true); };
  const pick = (i) => { onChange(options[i][0]); setOpen(false); };

  const onKey = (e) => {
    const last = options.length - 1;
    if (e.key === "Escape") { if (open) { e.preventDefault(); setOpen(false); } return; }
    if (e.key === "Tab") { setOpen(false); return; }
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      if (!open) return show();
      setActive((a) => e.key === "Home" ? 0 : e.key === "End" ? last : Math.min(last, Math.max(0, a + (e.key === "ArrowDown" ? 1 : -1))));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open ? pick(active) : show();
    }
  };

  return (
    <div className="dd" ref={root} data-open={open || undefined}>
      <input type="hidden" name={name} value={value} />
      <button
        type="button" className={value ? "pick set" : "pick"} aria-label={label}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKey}
      >
        <span>{options[selected][1]}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      <ul className="menu" id={`${id}-list`} role="listbox" aria-label={label} ref={list} tabIndex={-1}>
        {options.map(([v, text], i) => (
          <li
            key={v} id={`${id}-${i}`} role="option" aria-selected={i === selected}
            className={i === active ? "act" : undefined}
            onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => pick(i)}
          >
            <span>{text}</span>
            {i === selected && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>}
          </li>
        ))}
      </ul>
    </div>
  );
}
