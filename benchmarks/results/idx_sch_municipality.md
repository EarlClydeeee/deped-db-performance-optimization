# Benchmark: idx_sch_municipality

| Query | Avg ms | Runs (ms) |
| --- | --- | --- |
| Q1 Schools in a given municipality | 2.1 | 2.2, 2.4, 2.0, 2.0, 2.0 |

## Q1 Schools in a given municipality

```sql
SELECT * FROM schools WHERE municipality = 'QUEZON CITY';
```

```
-> Index lookup on schools using idx_sch_municipality (municipality='QUEZON CITY')  (cost=282 rows=805) (actual time=0.0324..2.01 rows=805 loops=1)
```
