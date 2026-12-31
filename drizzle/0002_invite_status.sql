-- Migration: add invite_status tracking to profiles
-- Run once in Supabase SQL Editor (or via your migration tool).

-- 1. Create the enum type
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'invite_status') THEN
    CREATE TYPE invite_status AS ENUM ('not_invited', 'pending', 'accepted');
  END IF;
END$$;

-- 2. Add columns to profiles
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS invite_status invite_status NOT NULL DEFAULT 'not_invited',
  ADD COLUMN IF NOT EXISTS invited_at     timestamptz;

-- 3. Back-fill: teachers whose Supabase auth email_confirmed_at is set
--    are already active → mark them as 'accepted'.
--    (Safe no-op if auth schema is not accessible from SQL editor;
--     you can skip this block and manually update known-active teachers.)
UPDATE profiles p
SET invite_status = 'accepted'
WHERE EXISTS (
  SELECT 1
  FROM auth.users u
  WHERE u.id::text = p.id
    AND u.email_confirmed_at IS NOT NULL
)
AND invite_status = 'not_invited';
