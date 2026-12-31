-- V3: Soft-delete support for profiles
-- Idempotent — safe to run more than once.

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- Partial index so active-teacher lookups stay fast
CREATE INDEX IF NOT EXISTS idx_profiles_not_deleted
  ON profiles (role)
  WHERE deleted_at IS NULL;
