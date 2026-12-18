# Benchmark: baseline-app-searches

| Query | Avg ms | Runs (ms) |
| --- | --- | --- |
| Q7 App search: enrollments of schools named "santa" | 36752.4 | 36032.0, 36893.0, 37166.0, 38440.0, 35231.0 |
| Q8 App search: all female enrollments | 14932.6 | 14351.0, 14594.0, 14796.0, 14762.0, 16160.0 |

## Q7 App search: enrollments of schools named "santa"

```sql
SELECT e.beis_school_id, s.school_name, e.school_year, e.grade_level, e.sex, e.learners FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id WHERE (s.beis_school_id = 'santa' OR s.school_name LIKE '%santa%') ORDER BY e.school_year DESC, e.grade_level, e.sex LIMIT 100;
```

```
-> Limit: 100 row(s)  (cost=7.37e+6 rows=100) (actual time=34509..35231 rows=100 loops=1)
    -> Nested loop inner join  (cost=7.37e+6 rows=15.8e+6) (actual time=34509..35231 rows=100 loops=1)
        -> Sort: e.school_year DESC, e.grade_level, e.sex  (cost=1.6e+6 rows=15.8e+6) (actual time=34457..34462 rows=56711 loops=1)
            -> Table scan on e  (cost=1.6e+6 rows=15.8e+6) (actual time=1.41..4286 rows=15.8e+6 loops=1)
        -> Filter: ((e.beis_school_id = 'santa') or (s.school_name like '%santa%'))  (cost=0.265 rows=1) (actual time=0.0135..0.0135 rows=0.00176 loops=56711)
            -> Single-row index lookup on s using PRIMARY (beis_school_id=e.beis_school_id)  (cost=0.265 rows=1) (actual time=0.0131..0.0131 rows=1 loops=56711)
```

## Q8 App search: all female enrollments

```sql
SELECT e.beis_school_id, s.school_name, e.school_year, e.grade_level, e.sex, e.learners FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id WHERE e.sex = 'F' ORDER BY e.school_year DESC, e.grade_level, e.sex LIMIT 100;
```

```
-> Limit: 100 row(s)  (cost=4.71e+6 rows=100) (actual time=16160..16160 rows=100 loops=1)
    -> Nested loop inner join  (cost=4.71e+6 rows=15.8e+6) (actual time=16160..16160 rows=100 loops=1)
        -> Sort: e.school_year DESC, e.grade_level  (cost=1.6e+6 rows=15.8e+6) (actual time=16160..16160 rows=100 loops=1)
            -> Filter: (e.sex = 'F')  (cost=1.6e+6 rows=15.8e+6) (actual time=4.33..7334 rows=7.92e+6 loops=1)
                -> Table scan on e  (cost=1.6e+6 rows=15.8e+6) (actual time=4.32..5975 rows=15.8e+6 loops=1)
        -> Single-row index lookup on s using PRIMARY (beis_school_id=e.beis_school_id)  (cost=0.972 rows=1) (actual time=0.00565..0.00567 rows=1 loops=100)
```
