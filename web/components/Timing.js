// How long the query took. Amber past one second: that is the slow part the indexes fix.
export default function Timing({ ms, label = "" }) {
  const text = ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${ms} ms`;
  return (
    <span className={`timing ${ms >= 1000 ? "slow" : ""}`} title="Time MySQL took to run the query">
      {label} {text}
    </span>
  );
}
