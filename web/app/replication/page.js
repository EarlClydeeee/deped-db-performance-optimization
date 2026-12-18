import Timing from "@/components/Timing";
import { pool, timed } from "@/lib/db";

export const dynamic = "force-dynamic";
const mb = (n) => `${Number(n).toLocaleString()} MB`;

export default async function Database() {
  const [[info]] = await pool.query("SELECT VERSION() AS v, @@server_id AS id, @@port AS port, @@gtid_mode AS gtid, @@log_bin AS binlog, @@innodb_buffer_pool_size / 1048576 AS bp");
  const [members] = await pool.query("SELECT member_host, member_port, member_state, member_role FROM performance_schema.replication_group_members").catch(() => [[]]);
  const { rows: tables, ms } = await timed(
    "SELECT table_name AS t, table_rows AS r, ROUND(data_length / 1048576) AS d, ROUND(index_length / 1048576) AS i FROM information_schema.tables WHERE table_schema = 'deped_perf' ORDER BY table_name"
  );
  const inGroup = members.length > 0 && members.some((m) => m.member_host);
  return (
    <>
      <h1>Database</h1>
      <p className="lede">This laptop's MySQL server and its place in the replication group.</p>
      <h2>Server</h2>
      <dl className="panel facts">
        {[["Version", info.v], ["Server ID", info.id], ["Port", info.port], ["GTID mode", info.gtid], ["Binary log", info.binlog ? "on" : "off"], ["Buffer pool", mb(info.bp)]].map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{String(v)}</dd></div>
        ))}
      </dl>
      <h2>Replication group</h2>
      <div className="panel tablewrap" style={{ padding: "0 1.2rem" }}>
        {inGroup ? (
          <table>
            <thead><tr><th>Member</th><th>State</th><th>Role</th></tr></thead>
            <tbody>{members.map((m) => <tr key={m.member_host + m.member_port}><td>{m.member_host}:{m.member_port}</td><td>{m.member_state}</td><td>{m.member_role}</td></tr>)}</tbody>
          </table>
        ) : (
          <div className="empty"><b>This server is standalone.</b>It has not joined a group yet. See SETUP.md to start or join one.</div>
        )}
      </div>
      <h2>Tables <Timing ms={ms} /></h2>
      <div className="panel tablewrap" style={{ padding: "0 1.2rem" }}>
        <table>
          <thead><tr><th>Table</th><th className="n">Rows (approx.)</th><th className="n">Data</th><th className="n">Indexes</th></tr></thead>
          <tbody>{tables.map((t) => <tr key={t.t}><td>{t.t}</td><td className="n">{Number(t.r).toLocaleString()}</td><td className="n">{mb(t.d)}</td><td className="n">{mb(t.i)}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="muted">Index size is the disk cost of indexing. It should grow after the indexes are added.</p>
    </>
  );
}
