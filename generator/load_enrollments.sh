#!/usr/bin/env bash
# Load generated chunk files into deped_perf.enrollments, one transaction per file.
# Usage: generator/load_enrollments.sh [dir]   (set MYSQL_ARGS to change user/password, default "-u root -p")
set -euo pipefail
dir=${1:-generated}
for f in "$dir"/enrollments_*.csv; do
  mysql ${MYSQL_ARGS:--u root -p} --local-infile=1 deped_perf -e "LOAD DATA LOCAL INFILE '$f' INTO TABLE enrollments FIELDS TERMINATED BY ',' LINES TERMINATED BY '\n' (beis_school_id,school_year,grade_level,sex,learners)"
  echo "loaded $f"
done
