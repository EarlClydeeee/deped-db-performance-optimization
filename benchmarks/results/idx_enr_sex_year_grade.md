# Benchmark: idx_enr_sex_year_grade

| Query | Avg ms | Runs (ms) |
| --- | --- | --- |
| Q8 App search: all female enrollments | 2.4 | 3.2, 2.2, 2.2, 2.2, 2.2 |

## Q8 App search: all female enrollments

```sql
SELECT e.beis_school_id, s.school_name, e.school_year, e.grade_level, e.sex, e.learners FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id WHERE e.sex = 'F' ORDER BY e.school_year DESC, e.grade_level, e.sex LIMIT 100;
```

```
-> Limit: 100 row(s)  (cost=9.53e+6 rows=100) (actual time=1.94..2.2 rows=100 loops=1)
    -> Nested loop inner join  (cost=9.53e+6 rows=7.9e+6) (actual time=1.94..2.2 rows=100 loops=1)
        -> Index lookup on e using idx_enr_sex_year_grade (sex='F')  (cost=919457 rows=7.9e+6) (actual time=1.92..1.94 rows=100 loops=1)
        -> Single-row index lookup on s using PRIMARY (beis_school_id=e.beis_school_id)  (cost=0.989 rows=1) (actual time=0.00249..0.00251 rows=1 loops=100)
```
