-- Q1 Schools in a given municipality
SELECT * FROM schools WHERE municipality = 'QUEZON CITY';
-- Q2 School name prefix search
SELECT beis_school_id, school_name FROM schools WHERE school_name LIKE 'Santa%';
-- Q3 Schools in a region and sector, sorted by name
SELECT beis_school_id, school_name FROM schools WHERE region = 'Region V' AND sector = 'public' ORDER BY school_name;
-- Q4 One school's enrollment for a given year
SELECT grade_level, sex, learners FROM enrollments WHERE beis_school_id = '100001' AND school_year = 2023;
-- Q5 Total learners per region for a given year
SELECT s.region, SUM(e.learners) AS learners FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id WHERE e.school_year = 2023 GROUP BY s.region;
-- Q6 Grade 7 enrollment trend across years
SELECT school_year, SUM(learners) AS learners FROM enrollments WHERE grade_level = 7 GROUP BY school_year ORDER BY school_year;
-- Q7 App search: enrollments of schools named "santa"
SELECT e.beis_school_id, s.school_name, e.school_year, e.grade_level, e.sex, e.learners FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id WHERE (s.beis_school_id = 'santa' OR s.school_name LIKE '%santa%') ORDER BY e.school_year DESC, e.grade_level, e.sex LIMIT 100;
-- Q8 App search: all female enrollments
SELECT e.beis_school_id, s.school_name, e.school_year, e.grade_level, e.sex, e.learners FROM enrollments e JOIN schools s ON s.beis_school_id = e.beis_school_id WHERE e.sex = 'F' ORDER BY e.school_year DESC, e.grade_level, e.sex LIMIT 100;
