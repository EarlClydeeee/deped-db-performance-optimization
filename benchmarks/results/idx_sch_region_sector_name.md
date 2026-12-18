# Benchmark: idx_sch_region_sector_name

| Query | Avg ms | Runs (ms) |
| --- | --- | --- |
| Q3 Schools in a region and sector, sorted by name | 1.7 | 1.8, 1.7, 1.4, 2.2, 1.4 |

## Q3 Schools in a region and sector, sorted by name

```sql
SELECT beis_school_id, school_name FROM schools WHERE region = 'Region V' AND sector = 'public' ORDER BY school_name;
```

```
-> Covering index lookup on schools using idx_sch_region_sector_name (region='Region V', sector='public')  (cost=2103 rows=7008) (actual time=0.0348..1.44 rows=3824 loops=1)
```
