# Benchmark: after-indexes

| Query | Avg ms | Runs (ms) |
| --- | --- | --- |
| Q1 Schools in a given municipality | 2.3 | 2.0, 2.5, 2.4, 2.2, 2.2 |
| Q2 School name prefix search | 0.1 | 0.1, 0.1, 0.1, 0.0, 0.0 |
| Q3 Schools in a region and sector, sorted by name | 1.7 | 1.5, 1.8, 1.4, 1.5, 2.3 |
| Q4 One school's enrollment for a given year | 0.1 | 0.1, 0.1, 0.1, 0.1, 0.1 |
| Q5 Total learners per region for a given year | 946.8 | 940.0, 950.0, 949.0, 947.0, 948.0 |
| Q6 Grade 7 enrollment trend across years | 386.6 | 302.0, 304.0, 293.0, 427.0, 607.0 |
| Q7 App search: enrollments of schools named "santa" | 92.8 | 97.9, 91.4, 89.1, 97.5, 88.1 |
| Q8 App search: all female enrollments | 2.2 | 2.2, 2.2, 2.2, 2.3, 2.2 |

## Q1 Schools in a given municipality

```sql
SELECT * FROM schools WHERE municipality = 'QUEZON CITY';
```

```
-> Index lookup on schools using idx_sch_municipality (municipality='QUEZON CITY')  (cost=282 rows=805) (actual time=0.0171..2.24 rows=805 loops=1)
```

## Q2 School name prefix search

```sql
SELECT beis_school_id, school_name FROM schools WHERE school_name LIKE 'Santa%';
```

```
-> Filter: (schools.school_name like 'Santa%')  (cost=28.2 rows=84) (actual time=0.0186..0.0494 rows=84 loops=1)
    -> Covering index range scan on schools using idx_sch_name over ('Santa																																																																																																																																																																																																																																																										' <= school_name <= 'Santa??????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????')  (cost=28.2 rows=84) (actual time=0.0175..0.0415 rows=84 loops=1)
```

## Q3 Schools in a region and sector, sorted by name

```sql
SELECT beis_school_id, school_name FROM schools WHERE region = 'Region V' AND sector = 'public' ORDER BY school_name;
```

```
-> Covering index lookup on schools using idx_sch_region_sector_name (region='Region V', sector='public')  (cost=2103 rows=7008) (actual time=0.0383..2.26 rows=3824 loops=1)
```

## Q4 One school's enrollment for a given year

```sql
SELECT grade_level, sex, learners FROM enrollments WHERE beis_school_id = '100001' AND school_year = 2023;
```

```
-> Index lookup on enrollments using idx_enr_school_year (beis_school_id='100001', school_year=2023)  (cost=27.9 rows=26) (actual time=0.0528..0.056 rows=26 loops=1)
```

## Q5 Total learners per region for a given year

```sql
SELECT s.region, SUM(e.learners) AS learners FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id WHERE e.school_year = 2023 GROUP BY s.region;
```

```
-> Group aggregate: sum(e.learners)  (cost=419216 rows=16) (actual time=41.2..948 rows=17 loops=1)
    -> Nested loop inner join  (cost=254097 rows=1.65e+6) (actual time=0.0359..732 rows=1.58e+6 loops=1)
        -> Covering index scan on s using idx_sch_region_sector_name  (cost=6768 rows=63752) (actual time=0.0194..15.4 rows=60924 loops=1)
        -> Covering index lookup on e using idx_enr_year_school_learners (school_year=2023, beis_school_id=s.beis_school_id)  (cost=1.29 rows=25.9) (actual time=0.00813..0.0107 rows=26 loops=60924)
```

## Q6 Grade 7 enrollment trend across years

```sql
SELECT school_year, SUM(learners) AS learners FROM enrollments WHERE grade_level = 7 GROUP BY school_year ORDER BY school_year;
```

```
-> Group aggregate: sum(enrollments.learners)  (cost=515135 rows=4746) (actual time=35..607 rows=10 loops=1)
    -> Covering index lookup on enrollments using idx_enr_grade_year_learners (grade_level=7)  (cost=259901 rows=2.55e+6) (actual time=0.143..429 rows=1.22e+6 loops=1)
```

## Q7 App search: enrollments of schools named "santa"

```sql
SELECT e.beis_school_id, s.school_name, e.school_year, e.grade_level, e.sex, e.learners FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id WHERE (s.beis_school_id = 'santa' OR s.school_name LIKE '%santa%') ORDER BY e.school_year DESC, e.grade_level, e.sex LIMIT 100;
```

```
-> Limit: 100 row(s)  (actual time=88.1..88.1 rows=100 loops=1)
    -> Sort: e.school_year DESC, e.grade_level, e.sex, limit input to 100 row(s) per chunk  (actual time=88.1..88.1 rows=100 loops=1)
        -> Stream results  (cost=3.6e+6 rows=3.4e+6) (actual time=6.72..82.6 rows=29120 loops=1)
            -> Nested loop inner join  (cost=3.6e+6 rows=3.4e+6) (actual time=6.72..75.4 rows=29120 loops=1)
                -> Filter: ((s.beis_school_id = 'santa') or (s.school_name like '%santa%'))  (cost=6768 rows=12750) (actual time=6.62..28.8 rows=112 loops=1)
                    -> Covering index scan on s using idx_sch_name  (cost=6768 rows=63752) (actual time=0.0229..11.9 rows=60924 loops=1)
                -> Index lookup on e using idx_enr_school_year (beis_school_id=s.beis_school_id)  (cost=255 rows=267) (actual time=0.0679..0.407 rows=260 loops=112)
```

## Q8 App search: all female enrollments

```sql
SELECT e.beis_school_id, s.school_name, e.school_year, e.grade_level, e.sex, e.learners FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id WHERE e.sex = 'F' ORDER BY e.school_year DESC, e.grade_level, e.sex LIMIT 100;
```

```
-> Limit: 100 row(s)  (cost=3.68e+6 rows=100) (actual time=1.89..2.16 rows=100 loops=1)
    -> Nested loop inner join  (cost=3.68e+6 rows=7.9e+6) (actual time=1.89..2.15 rows=100 loops=1)
        -> Index lookup on e using idx_enr_sex_year_grade (sex='F')  (cost=917256 rows=7.9e+6) (actual time=1.88..1.89 rows=100 loops=1)
        -> Single-row index lookup on s using PRIMARY (beis_school_id=e.beis_school_id)  (cost=0.25 rows=1) (actual time=0.00245..0.00247 rows=1 loops=100)
```
