-- V4: Teacher certifications on the public profile
-- Idempotent — safe to run more than once.

ALTER TABLE teachers
  ADD COLUMN IF NOT EXISTS certifications JSONB NOT NULL DEFAULT '[]';
