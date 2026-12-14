CREATE DATABASE IF NOT EXISTS deped_perf
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE deped_perf;

CREATE TABLE IF NOT EXISTS schools (
  region VARCHAR(100),
  division VARCHAR(150),
  district VARCHAR(150),
  beis_school_id VARCHAR(20) NOT NULL PRIMARY KEY,
  school_name VARCHAR(255),
  street_address TEXT,
  municipality VARCHAR(150),
  legislative_district VARCHAR(100),
  barangay VARCHAR(150),
  sector VARCHAR(50),
  settlement_type VARCHAR(50),
  school_subclassification VARCHAR(100),
  modified_cultural_offering_classification VARCHAR(100),
  masterlist_page INT
) ENGINE=InnoDB;