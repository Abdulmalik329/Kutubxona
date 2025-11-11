-- ============================================
-- DATABASE RESET INSTRUCTIONS
-- ============================================
-- Run these commands in your MySQL client to reset the database
-- and remove duplicate data that's causing unique constraint violations

-- Option 1: COMPLETE RESET (Recommended for development)
-- This will drop and recreate the entire database
DROP DATABASE IF EXISTS kutubxona_db;
CREATE DATABASE kutubxona_db;

-- Then restart your NestJS application
-- TypeORM will automatically recreate all tables with proper constraints

-- ============================================
-- Option 2: PARTIAL CLEANUP (If you want to keep some data)
-- ============================================

-- First, stop the application
-- Then run these commands to remove duplicates:

-- Remove duplicate categories (keeps only first occurrence)
DELETE FROM categories 
WHERE id NOT IN (
    SELECT MIN(id) FROM categories GROUP BY name
);

-- Remove duplicate publishers
DELETE FROM publishers 
WHERE id NOT IN (
    SELECT MIN(id) FROM publishers GROUP BY name
);

-- Remove duplicate authors
DELETE FROM authors 
WHERE id NOT IN (
    SELECT MIN(id) FROM authors GROUP BY CONCAT(first_name, last_name)
);

-- Then restart your application

-- ============================================
-- RECOMMENDED APPROACH FOR THIS ERROR:
-- ============================================
-- 1. Stop the NestJS server (Ctrl+C)
-- 2. Run Option 1 commands above to drop and recreate the database
-- 3. Restart the NestJS server (npm run start:dev)
-- 4. The application will automatically recreate all tables with proper constraints
