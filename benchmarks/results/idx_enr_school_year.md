# Benchmark: idx_enr_school_year

| Query | Avg ms | Runs (ms) |
| --- | --- | --- |
| Q4 One school's enrollment for a given year | 0.1 | 0.1, 0.1, 0.1, 0.1, 0.1 |

## Q4 One school's enrollment for a given year

```sql
SELECT grade_level, sex, learners FROM enrollments WHERE beis_school_id = '100001' AND school_year = 2023;
```

```
-> Index lookup on enrollments using idx_enr_school_year (beis_school_id='100001', school_year=2023)  (cost=23.7 rows=26) (actual time=0.0858..0.0905 rows=26 loops=1)
```
