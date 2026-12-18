# Benchmark: idx_enr_grade_year_learners

| Query | Avg ms | Runs (ms) |
| --- | --- | --- |
| Q6 Grade 7 enrollment trend across years | 319.8 | 315.0, 339.0, 311.0, 329.0, 305.0 |

## Q6 Grade 7 enrollment trend across years

```sql
SELECT school_year, SUM(learners) AS learners FROM enrollments WHERE grade_level = 7 GROUP BY school_year ORDER BY school_year;
```

```
-> Group aggregate: sum(enrollments.learners)  (cost=515135 rows=4746) (actual time=31.4..305 rows=10 loops=1)
    -> Covering index lookup on enrollments using idx_enr_grade_year_learners (grade_level=7)  (cost=259901 rows=2.55e+6) (actual time=0.3..234 rows=1.22e+6 loops=1)
```
