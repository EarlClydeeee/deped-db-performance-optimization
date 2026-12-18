#!/usr/bin/env python3
"""Cost of indexing: time to insert 100,000 rows into enrollments, and table/index size.

Usage: python3 -I benchmarks/insert_cost.py LABEL [chunk.csv]
1 warm-up + 5 timed loads. Every load is rolled back, so no rows are kept.
Writes benchmarks/results/LABEL.md. Needs local_infile=1. Connection: env MYSQL_ARGS, as in run.py.
"""
import os, shlex, statistics, subprocess, sys

label = sys.argv[1]
chunk = sys.argv[2] if len(sys.argv) > 2 else "generated/enrollments_0001.csv"
args = shlex.split(os.environ.get("MYSQL_ARGS", "-u root -h 127.0.0.1 -P 3307"))
here = os.path.dirname(os.path.abspath(__file__))

def sql(q):
    return subprocess.run(["mysql", *args, "--local-infile=1", "-N", "-B", "deped_perf", "-e", q],
                          capture_output=True, text=True, check=True).stdout.strip()

LOAD = (f"SET autocommit=0; SET @t=SYSDATE(6); LOAD DATA LOCAL INFILE '{chunk}' INTO TABLE enrollments "
        "FIELDS TERMINATED BY ',' LINES TERMINATED BY '\\n' (beis_school_id,school_year,grade_level,sex,learners); "
        "SELECT ROW_COUNT(), TIMESTAMPDIFF(MICROSECOND, @t, SYSDATE(6))/1000; ROLLBACK")

runs = []
for i in range(6):
    rows, ms = sql(LOAD).split("\t")
    assert rows == "100000", rows
    if i:
        runs.append(float(ms))
sql("ANALYZE TABLE enrollments, schools")
sizes = sql("SET SESSION information_schema_stats_expiry=0; SELECT table_name, ROUND(data_length/1048576), ROUND(index_length/1048576) "
            "FROM information_schema.tables WHERE table_schema='deped_perf' ORDER BY table_name")
avg = statistics.mean(runs)
out = [f"# Indexing cost: {label}\n", f"Insert 100,000 enrollment rows: **{avg:.0f} ms** average (runs: {', '.join(f'{r:.0f}' for r in runs)})\n",
       "| Table | Data MB | Index MB |", "| --- | --- | --- |"]
out += ["| " + " | ".join(l.split("\t")) + " |" for l in sizes.splitlines()]
os.makedirs(os.path.join(here, "results"), exist_ok=True)
open(os.path.join(here, "results", label + ".md"), "w").write("\n".join(out) + "\n")
print("\n".join(out))
