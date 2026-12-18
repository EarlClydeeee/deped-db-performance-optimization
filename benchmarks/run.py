#!/usr/bin/env python3
"""Run benchmarks/queries.sql: 1 warm-up + 5 timed EXPLAIN ANALYZE runs per query.

Usage: python3 -I benchmarks/run.py LABEL [Q1 Q4 ...]     (e.g. baseline, idx-municipality; default all queries)
Connection: env MYSQL_ARGS, default "-u root -h 127.0.0.1 -P 3307". Writes benchmarks/results/LABEL.md.
Run every benchmark on the same laptop, plugged in, other heavy apps closed.
"""
import os, re, shlex, statistics, subprocess, sys

label = sys.argv[1]
args = shlex.split(os.environ.get("MYSQL_ARGS", "-u root -h 127.0.0.1 -P 3307"))
here = os.path.dirname(os.path.abspath(__file__))
queries = re.findall(r"-- (Q\d) (.*)\n(.*;)", open(os.path.join(here, "queries.sql")).read())
if sys.argv[2:]:
    queries = [q for q in queries if q[0] in sys.argv[2:]]

def explain(sql):
    out = subprocess.run(["mysql", *args, "--raw", "-N", "-B", "deped_perf", "-e", "EXPLAIN ANALYZE " + sql],
                         capture_output=True, text=True, check=True).stdout
    return out, float(re.search(r"actual time=[\d.]+\.\.([\d.]+)", out).group(1))

lines = [f"# Benchmark: {label}\n", "| Query | Avg ms | Runs (ms) |", "| --- | --- | --- |"]
plans = []
for qid, desc, sql in queries:
    explain(sql)  # warm-up
    runs = []
    for _ in range(5):
        plan, ms = explain(sql)
        runs.append(ms)
    lines.append(f"| {qid} {desc} | {statistics.mean(runs):.1f} | {', '.join(f'{r:.1f}' for r in runs)} |")
    plans.append(f"## {qid} {desc}\n\n```sql\n{sql}\n```\n\n```\n{plan.strip()}\n```\n")
    print(qid, f"{statistics.mean(runs):.1f} ms")

os.makedirs(os.path.join(here, "results"), exist_ok=True)
open(os.path.join(here, "results", label + ".md"), "w").write("\n".join(lines) + "\n\n" + "\n".join(plans))
