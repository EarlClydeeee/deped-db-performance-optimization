// Re-mounts on every navigation, so the .page entrance animation replays.
export default function Template({ children }) {
  return <div className="page">{children}</div>;
}
