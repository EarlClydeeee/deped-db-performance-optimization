export default function Loading() {
  return (
    <div aria-busy="true" style={{ maxWidth: 720, margin: "10vh auto 0" }}>
      <div className="skel" style={{ width: "30%", height: 28, marginBottom: 12 }} />
      <p className="muted">Running the query on the full data set. Unindexed queries can take a few seconds…</p>
      {Array.from({ length: 7 }, (_, i) => <div key={i} className="skel" style={{ height: 34, marginTop: 8 }} />)}
    </div>
  );
}
