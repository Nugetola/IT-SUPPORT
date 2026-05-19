-- PostgreSQL database setup instructions
-- 
-- Prerequisites:
-- 1. PostgreSQL 12+ installed
-- 2. User has superuser privileges
--
-- Steps to initialize database:
-- 1. Create database: createdb it_support_db
-- 2. Connect: psql -U postgres -d it_support_db
-- 3. Run schema: \i database/schema.sql
-- 4. Run seed data: \i database/seed.sql
--
-- Or run directly from command line:
-- psql -U postgres -d it_support_db -f database/schema.sql
-- psql -U postgres -d it_support_db -f database/seed.sql

CREATE DATABASE it_support_db;
