#!/usr/bin/env python3
"""Generate SYNTHETIC enrollment rows for every school in the CSV.

One row per school x school year x grade (0=K, 1-12) x sex. Grades a school does not
offer get learners = 0, so the row count is always schools * 26 * years (~15.8M for 10 years).
Output: chunk files of ROWS_PER_FILE rows, columns beis_school_id,school_year,grade_level,sex,learners
(enrollment_id is auto-increment). Same --seed gives the same data.
"""
import argparse, csv, math, os, random

# grades offered per modified_cultural_offering_classification (0 = Kindergarten)
OFFERS = {
    "purely_es": range(0, 7), "es_and_jhs": range(0, 11), "jhs_with_shs": range(7, 13),
    "purely_jhs": range(7, 11), "purely_shs": range(11, 13), "all_offering": range(0, 13),
}
# share of the first grade's cohort still enrolled at each grade (dropout with age)
RETAIN = [1.0, 1.0, .98, .97, .96, .95, .93, .9, .88, .86, .84, .75, .72]
SECTOR_SIZE = {"public": 1.0, "private": 0.6, "suc_luc": 2.5}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--csv", default="basic_education_institutions.csv")
    ap.add_argument("--out", default="generated")
    ap.add_argument("--first-year", type=int, default=2016)
    ap.add_argument("--years", type=int, default=10)
    ap.add_argument("--rows-per-file", type=int, default=100_000)  # keeps each load under the 150MB GR limit
    ap.add_argument("--seed", type=int, default=42)
    a = ap.parse_args()
    rng = random.Random(a.seed)
    os.makedirs(a.out, exist_ok=True)

    schools = []  # (id, offered grades, cohort size per sex)
    with open(a.csv, encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            cohort = rng.lognormvariate(3.2, 0.6) * SECTOR_SIZE.get(r["sector"], 1.0)
            schools.append((r["beis_school_id"], OFFERS[r["modified_cultural_offering_classification"]], cohort))

    n = fno = 0
    out = None
    for y in range(a.years):
        # slow growth, with a dip in 2020 and 2021 (pandemic)
        year = a.first_year + y
        trend = (1 + 0.01 * y) * {2020: 0.93, 2021: 0.9}.get(year, 1.0)
        for sid, grades, cohort in schools:
            for g in range(13):
                for sex in "MF":
                    if g in grades:
                        v = cohort * RETAIN[g] * trend * (0.52 if sex == "F" and g >= 7 else 0.5) * 2
                        learners = max(1, round(rng.gauss(v, v * 0.05)))
                    else:
                        learners = 0
                    if n % a.rows_per_file == 0:
                        if out: out.close()
                        fno += 1
                        out = open(os.path.join(a.out, f"enrollments_{fno:04d}.csv"), "w", newline="")
                    out.write(f"{sid},{year},{g},{sex},{learners}\n")
                    n += 1
    out.close()
    assert n == len(schools) * 26 * a.years
    print(f"{n} rows in {fno} files in {a.out}/")

if __name__ == "__main__":
    main()
