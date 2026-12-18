# Benchmark: idx_enr_year_school_learners

| Query | Avg ms | Runs (ms) |
| --- | --- | --- |
| Q5 Total learners per region for a given year | 1558.2 | 1625.0, 1595.0, 1564.0, 1500.0, 1507.0 |

## Q5 Total learners per region for a given year

```sql
SELECT s.region, SUM(e.learners) AS learners FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id WHERE e.school_year = 2023 GROUP BY s.region;
```

```
-> Table scan on <temporary>  (actual time=1507..1507 rows=17 loops=1)
    -> Aggregate using temporary table  (actual time=1507..1507 rows=17 loops=1)
        -> Nested loop inner join  (cost=254097 rows=1.65e+6) (actual time=0.0404..725 rows=1.58e+6 loops=1)
            -> Table scan on s  (cost=6768 rows=63752) (actual time=0.0249..19.5 rows=60924 loops=1)
            -> Covering index lookup on e using idx_enr_year_school_learners (school_year=2023, beis_school_id=s.beis_school_id)  (cost=1.29 rows=25.9) (actual time=0.00773..0.0105 rows=26 loops=60924)
```
