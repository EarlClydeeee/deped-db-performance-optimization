# Benchmark: baseline

| Query | Avg ms | Runs (ms) |
| --- | --- | --- |
| Q1 Schools in a given municipality | 55.9 | 55.8, 56.2, 55.5, 56.6, 55.2 |
| Q2 School name prefix search | 20.0 | 20.6, 20.4, 19.7, 19.4, 19.9 |
| Q3 Schools in a region and sector, sorted by name | 37.2 | 36.5, 37.7, 38.3, 36.2, 37.5 |
| Q4 One school's enrollment for a given year | 5835.8 | 6070.0, 5782.0, 5844.0, 5765.0, 5718.0 |
| Q5 Total learners per region for a given year | 7245.2 | 7191.0, 7215.0, 7365.0, 7405.0, 7050.0 |
| Q6 Grade 7 enrollment trend across years | 5529.6 | 5529.0, 5559.0, 5370.0, 5604.0, 5586.0 |

## Q1 Schools in a given municipality

```sql
SELECT * FROM schools WHERE municipality = 'QUEZON CITY';
```

```
-> Filter: (schools.municipality = 'QUEZON CITY')  (cost=5847 rows=5454) (actual time=30.9..55.2 rows=805 loops=1)
    -> Table scan on schools  (cost=5847 rows=54538) (actual time=0.0266..51.6 rows=60924 loops=1)
```

## Q2 School name prefix search

```sql
SELECT beis_school_id, school_name FROM schools WHERE school_name LIKE 'Santa%';
```

```
-> Filter: (schools.school_name like 'Santa%')  (cost=5847 rows=6059) (actual time=0.251..19.9 rows=84 loops=1)
    -> Table scan on schools  (cost=5847 rows=54538) (actual time=0.0503..16.3 rows=60924 loops=1)
```

## Q3 Schools in a region and sector, sorted by name

```sql
SELECT beis_school_id, school_name FROM schools WHERE region = 'Region V' AND sector = 'public' ORDER BY school_name;
```

```
-> Sort: schools.school_name  (cost=5847 rows=54538) (actual time=37.3..37.5 rows=3824 loops=1)
    -> Filter: ((schools.region = 'Region V') and (schools.sector = 'public'))  (cost=5847 rows=54538) (actual time=0.118..27.6 rows=3824 loops=1)
        -> Table scan on schools  (cost=5847 rows=54538) (actual time=0.0295..20.8 rows=60924 loops=1)
```

## Q4 One school's enrollment for a given year

```sql
SELECT grade_level, sex, learners FROM enrollments WHERE beis_school_id = '100001' AND school_year = 2023;
```

```
-> Filter: ((enrollments.school_year = 2023) and (enrollments.beis_school_id = '100001'))  (cost=1.56e+6 rows=154016) (actual time=4186..5718 rows=26 loops=1)
    -> Table scan on enrollments  (cost=1.56e+6 rows=15.4e+6) (actual time=4.16..4930 rows=15.8e+6 loops=1)
```

## Q5 Total learners per region for a given year

```sql
SELECT s.region, SUM(e.learners) AS learners FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id WHERE e.school_year = 2023 GROUP BY s.region;
```

```
-> Table scan on <temporary>  (actual time=7050..7050 rows=17 loops=1)
    -> Aggregate using temporary table  (actual time=7050..7050 rows=17 loops=1)
        -> Nested loop inner join  (cost=2.1e+6 rows=1.54e+6) (actual time=4127..6207 rows=1.58e+6 loops=1)
            -> Filter: (e.school_year = 2023)  (cost=1.56e+6 rows=1.54e+6) (actual time=4127..5667 rows=1.58e+6 loops=1)
                -> Table scan on e  (cost=1.56e+6 rows=15.4e+6) (actual time=4.25..5066 rows=15.8e+6 loops=1)
            -> Single-row index lookup on s using PRIMARY (beis_school_id=e.beis_school_id)  (cost=0.25 rows=1) (actual time=224e-6..241e-6 rows=1 loops=1.58e+6)
```

## Q6 Grade 7 enrollment trend across years

```sql
SELECT school_year, SUM(learners) AS learners FROM enrollments WHERE grade_level = 7 GROUP BY school_year ORDER BY school_year;
```

```
-> Sort: enrollments.school_year  (actual time=5586..5586 rows=10 loops=1)
    -> Table scan on <temporary>  (actual time=5586..5586 rows=10 loops=1)
        -> Aggregate using temporary table  (actual time=5586..5586 rows=10 loops=1)
            -> Filter: (enrollments.grade_level = 7)  (cost=1.56e+6 rows=1.54e+6) (actual time=4.23..5209 rows=1.22e+6 loops=1)
                -> Table scan on enrollments  (cost=1.56e+6 rows=15.4e+6) (actual time=4.23..4493 rows=15.8e+6 loops=1)
```
