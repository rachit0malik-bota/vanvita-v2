-- ============================================================
-- V2__profile_status.sql  (idempotent — safe to re-run)
-- Replace the `active` boolean on profiles with a richer
-- `status` enum: pending | active | inactive
--
-- pending  = invite sent, teacher hasn't set password yet
-- active   = live account, can log in
-- inactive = admin-disabled, cannot log in (data preserved)
-- ============================================================

-- 1. Create enum (idempotent)
DO $$ BEGIN
  CREATE TYPE profile_status AS ENUM ('pending', 'active', 'inactive');
EXCEPTION WHEN duplicate_object THEN NULL; END$$;

-- 2. Add `status` column (idempotent — skipped if already exists)
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS status profile_status NOT NULL DEFAULT 'active';

-- 3. Back-fill from old `active` boolean, then drop it (idempotent)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'active'
  ) THEN
    UPDATE profiles SET status = 'inactive' WHERE active = FALSE AND status = 'active';
    ALTER TABLE profiles DROP COLUMN active;
  END IF;
END$$;

-- 3b. Drop old `invite_status` column if a previous migration left it behind (idempotent)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'invite_status'
  ) THEN
    ALTER TABLE profiles DROP COLUMN invite_status;
  END IF;
END$$;

-- 4. Add `invited_at` column (idempotent)
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS invited_at TIMESTAMPTZ;

-- 5. Back-fill confirmed Supabase users → 'active' (safe no-op if no auth schema access)
DO $$
BEGIN
  UPDATE profiles p
  SET status = 'active'
  WHERE status = 'pending'
    AND EXISTS (
      SELECT 1 FROM auth.users u
      WHERE u.id::text = p.id
        AND u.email_confirmed_at IS NOT NULL
    );
EXCEPTION
  WHEN insufficient_privilege THEN NULL;
  WHEN undefined_table        THEN NULL;
END$$;
