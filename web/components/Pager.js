import Link from "next/link";

export default function Pager({ path, params, page, pages }) {
  if (pages <= 1) return null;
  const href = (p) => {
    const sp = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
    if (p > 1) sp.set("page", p);
    return `${path}${sp.size ? "?" + sp : ""}`;
  };
  return (
    <div className="pager">
      {page > 1 ? <Link href={href(page - 1)}>← Previous</Link> : <span />}
      <span className="muted">Page {page.toLocaleString()} of {pages.toLocaleString()}</span>
      {page < pages ? <Link href={href(page + 1)}>Next →</Link> : <span />}
    </div>
  );
}
