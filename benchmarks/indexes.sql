-- Indexes for Q1-Q8, in the order they were added and measured (see benchmarks/results).
-- Run once, on one laptop only. In a replication group, the others receive them automatically.
USE deped_perf;
-- Q4, Q7: find one school's rows directly
CREATE INDEX idx_enr_school_year ON enrollments (beis_school_id, school_year);
-- Q5: covering, reads only the chosen year
CREATE INDEX idx_enr_year_school_learners ON enrollments (school_year, beis_school_id, learners);
-- Q6: covering, reads only the chosen grade, already in year order
CREATE INDEX idx_enr_grade_year_learners ON enrollments (grade_level, school_year, learners);
-- Q8: matches the filter and the sort order, so MySQL stops after 100 rows
CREATE INDEX idx_enr_sex_year_grade ON enrollments (sex, school_year DESC, grade_level);
-- Q1
CREATE INDEX idx_sch_municipality ON schools (municipality);
-- Q2: covering (the primary key is part of every index)
CREATE INDEX idx_sch_name ON schools (school_name);
-- Q3: filter plus sort order
CREATE INDEX idx_sch_region_sector_name ON schools (region, sector, school_name);
