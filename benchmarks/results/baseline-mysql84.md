# Benchmark: baseline-mysql84

| Query | Avg ms | Runs (ms) |
| --- | --- | --- |
| Q1 Schools in a given municipality | 40.8 | 40.8, 40.3, 39.5, 42.9, 40.6 |
| Q2 School name prefix search | 18.8 | 18.7, 17.5, 18.3, 21.4, 18.1 |
| Q3 Schools in a region and sector, sorted by name | 37.1 | 34.5, 44.7, 34.3, 36.5, 35.5 |
| Q4 One school's enrollment for a given year | 6238.8 | 6193.0, 6006.0, 7212.0, 6053.0, 5730.0 |
| Q5 Total learners per region for a given year | 6649.2 | 6591.0, 6650.0, 6733.0, 6529.0, 6743.0 |
| Q6 Grade 7 enrollment trend across years | 5130.8 | 5419.0, 5202.0, 4857.0, 5033.0, 5143.0 |

## Q1 Schools in a given municipality

```sql
SELECT * FROM schools WHERE municipality = 'QUEZON CITY';
```

```
-> Filter: (schools.municipality = 'QUEZON CITY')  (cost=6639 rows=6247) (actual time=22.9..40.6 rows=805 loops=1)
    -> Table scan on schools  (cost=6639 rows=62465) (actual time=0.0161..37 rows=60924 loops=1)
```

## Q2 School name prefix search

```sql
SELECT beis_school_id, school_name FROM schools WHERE school_name LIKE 'Santa%';
```

```
-> Filter: (schools.school_name like 'Santa%')  (cost=6639 rows=6940) (actual time=0.312..18.1 rows=84 loops=1)
    -> Table scan on schools  (cost=6639 rows=62465) (actual time=0.0253..14.9 rows=60924 loops=1)
```

## Q3 Schools in a region and sector, sorted by name

```sql
SELECT beis_school_id, school_name FROM schools WHERE region = 'Region V' AND sector = 'public' ORDER BY school_name;
```

```
-> Sort: schools.school_name  (cost=6639 rows=62465) (actual time=35.2..35.5 rows=3824 loops=1)
    -> Filter: ((schools.region = 'Region V') and (schools.sector = 'public'))  (cost=6639 rows=62465) (actual time=0.0914..24.4 rows=3824 loops=1)
        -> Table scan on schools  (cost=6639 rows=62465) (actual time=0.0221..17.9 rows=60924 loops=1)
```

## Q4 One school's enrollment for a given year

```sql
SELECT grade_level, sex, learners FROM enrollments WHERE beis_school_id = '100001' AND school_year = 2023;
```

```
-> Filter: ((enrollments.school_year = 2023) and (enrollments.beis_school_id = '100001'))  (cost=1.56e+6 rows=154016) (actual time=4497..5730 rows=26 loops=1)
    -> Table scan on enrollments  (cost=1.56e+6 rows=15.4e+6) (actual time=170..5003 rows=15.8e+6 loops=1)
```

## Q5 Total learners per region for a given year

```sql
SELECT s.region, SUM(e.learners) AS learners FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id WHERE e.school_year = 2023 GROUP BY s.region;
```

```
-> Table scan on <temporary>  (actual time=6743..6743 rows=17 loops=1)
    -> Aggregate using temporary table  (actual time=6743..6743 rows=17 loops=1)
        -> Nested loop inner join  (cost=2.1e+6 rows=1.54e+6) (actual time=4195..5946 rows=1.58e+6 loops=1)
            -> Filter: (e.school_year = 2023)  (cost=1.56e+6 rows=1.54e+6) (actual time=4195..5379 rows=1.58e+6 loops=1)
                -> Table scan on e  (cost=1.56e+6 rows=15.4e+6) (actual time=0.69..4785 rows=15.8e+6 loops=1)
            -> Single-row index lookup on s using PRIMARY (beis_school_id=e.beis_school_id)  (cost=0.25 rows=1) (actual time=246e-6..263e-6 rows=1 loops=1.58e+6)
```

## Q6 Grade 7 enrollment trend across years

```sql
SELECT school_year, SUM(learners) AS learners FROM enrollments WHERE grade_level = 7 GROUP BY school_year ORDER BY school_year;
```

```
-> Sort: enrollments.school_year  (actual time=5143..5143 rows=10 loops=1)
    -> Table scan on <temporary>  (actual time=5143..5143 rows=10 loops=1)
        -> Aggregate using temporary table  (actual time=5143..5143 rows=10 loops=1)
            -> Filter: (enrollments.grade_level = 7)  (cost=1.56e+6 rows=1.54e+6) (actual time=0.764..4767 rows=1.22e+6 loops=1)
                -> Table scan on enrollments  (cost=1.56e+6 rows=15.4e+6) (actual time=0.76..4045 rows=15.8e+6 loops=1)
```
