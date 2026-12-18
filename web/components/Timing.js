// Shows how long the query took. Turns amber past one second: that is the slow part the indexes fix.
export default function Timing({ ms, label = "Query" }) {
  return (
    <span className={`chip ${ms >= 1000 ? "slow" : ""}`} title="Time MySQL took to run the query">
      {label} <b>{ms.toLocaleString()} ms</b>
    </span>
  );
}
