-- ============================================================
-- V1__initial_schema.sql  (idempotent — safe to re-run)
-- Full initial schema for VANVITA Wellbeing
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";   -- gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "btree_gist"; -- exclusion constraints on non-geometry types

-- ---------------------------------------------------------------------------
-- Enums (each wrapped in DO block so re-runs don't fail)
-- ---------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE profile_role AS ENUM ('teacher', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END$$;

DO $$ BEGIN
  CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed', 'no_show');
EXCEPTION WHEN duplicate_object THEN NULL; END$$;

DO $$ BEGIN
  CREATE TYPE session_type_id AS ENUM ('free-intro', 'consultation', 'herway-pilot', 'business-briefing', 'retreat-hold');
EXCEPTION WHEN duplicate_object THEN NULL; END$$;

DO $$ BEGIN
  CREATE TYPE availability_kind AS ENUM ('blocked', 'extra');
EXCEPTION WHEN duplicate_object THEN NULL; END$$;

DO $$ BEGIN
  CREATE TYPE blog_status AS ENUM ('draft', 'published');
EXCEPTION WHEN duplicate_object THEN NULL; END$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS profiles (
  id          VARCHAR(36)   PRIMARY KEY,
  role        profile_role  NOT NULL DEFAULT 'teacher',
  full_name   VARCHAR(200)  NOT NULL,
  email       VARCHAR(320)  NOT NULL UNIQUE,
  active      BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- teachers
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS teachers (
  id                    VARCHAR(36)   PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id            VARCHAR(36)   NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  slug                  VARCHAR(100)  NOT NULL UNIQUE,
  sort_order            INTEGER       NOT NULL DEFAULT 0,
  is_public             BOOLEAN       NOT NULL DEFAULT TRUE,
  role_title            VARCHAR(200)  NOT NULL,
  base_city             VARCHAR(100)  NOT NULL,
  timezone              VARCHAR(100)  NOT NULL DEFAULT 'Europe/London',
  lineage               VARCHAR(300)  NOT NULL DEFAULT '',
  languages             JSONB         NOT NULL DEFAULT '[]',
  specialties           JSONB         NOT NULL DEFAULT '[]',
  years_experience      INTEGER       NOT NULL DEFAULT 0,
  availability_note     VARCHAR(300)  NOT NULL DEFAULT '',
  bio                   TEXT          NOT NULL DEFAULT '',
  image_url             VARCHAR(500)  NOT NULL DEFAULT '',
  image_alt             VARCHAR(300)  NOT NULL DEFAULT '',
  default_meeting_url   VARCHAR(500),
  created_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- session_types
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS session_types (
  id               session_type_id  PRIMARY KEY,
  label            VARCHAR(100)     NOT NULL,
  duration_minutes INTEGER          NOT NULL DEFAULT 25,
  buffer_minutes   INTEGER          NOT NULL DEFAULT 10,
  active           BOOLEAN          NOT NULL DEFAULT TRUE
);
ALTER TABLE session_types ENABLE ROW LEVEL SECURITY;

INSERT INTO session_types VALUES
  ('free-intro',        'Free Intro Session',           25, 10, TRUE),
  ('consultation',      'One-to-One Consultation',      50, 10, TRUE),
  ('herway-pilot',      'HerWAY Postpartum Session',    45, 10, TRUE),
  ('business-briefing', 'Corporate Wellbeing Briefing', 30, 10, TRUE),
  ('retreat-hold',      'India Retreat Inquiry',         0,  0, TRUE)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- availability_rules
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS availability_rules (
  id          VARCHAR(36)  PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id  VARCHAR(36)  NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  weekday     INTEGER      NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  start_time  VARCHAR(5)   NOT NULL,
  end_time    VARCHAR(5)   NOT NULL,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
ALTER TABLE availability_rules ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- availability_exceptions
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS availability_exceptions (
  id          VARCHAR(36)        PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id  VARCHAR(36)        NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  kind        availability_kind  NOT NULL,
  date        VARCHAR(10)        NOT NULL,
  start_time  VARCHAR(5),
  end_time    VARCHAR(5),
  note        VARCHAR(300),
  created_at  TIMESTAMPTZ        NOT NULL DEFAULT NOW()
);
ALTER TABLE availability_exceptions ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- bookings
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookings (
  id                    VARCHAR(36)      PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code        VARCHAR(20)      NOT NULL UNIQUE,
  session_type_id       session_type_id  NOT NULL,
  teacher_id            VARCHAR(36)      NOT NULL REFERENCES teachers(id),
  preferred_teacher_id  VARCHAR(36),
  starts_at             TIMESTAMPTZ      NOT NULL,
  ends_at               TIMESTAMPTZ      NOT NULL,
  status                booking_status   NOT NULL DEFAULT 'confirmed',
  client_name           VARCHAR(200)     NOT NULL,
  client_email          VARCHAR(320)     NOT NULL,
  client_phone          VARCHAR(30),
  timezone_iana         VARCHAR(100)     NOT NULL,
  timezone_city         VARCHAR(100)     NOT NULL,
  notes                 TEXT             NOT NULL DEFAULT '',
  context_label         VARCHAR(300),
  join_url              VARCHAR(500),
  manage_token_hash     VARCHAR(60),
  cancelled_at          TIMESTAMPTZ,
  cancel_reason         TEXT,
  teacher_notes         TEXT,
  created_at            TIMESTAMPTZ      NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ      NOT NULL DEFAULT NOW()
);
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Exclusion constraint: prevent double-booking (skip if already exists)
DO $$ BEGIN
  ALTER TABLE bookings ADD CONSTRAINT bookings_no_overlap
    EXCLUDE USING GIST (
      teacher_id WITH =,
      tstzrange(starts_at, ends_at, '[)') WITH &&
    )
    WHERE (status IN ('confirmed', 'pending'));
EXCEPTION WHEN duplicate_table THEN NULL;
         WHEN duplicate_object THEN NULL; END$$;

-- ---------------------------------------------------------------------------
-- CMS: programmes
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS programmes (
  id           VARCHAR(100)  PRIMARY KEY,
  duration_tag VARCHAR(50)   NOT NULL,
  title        VARCHAR(200)  NOT NULL,
  summary      TEXT          NOT NULL,
  format       VARCHAR(200)  NOT NULL,
  ideal_for    VARCHAR(200)  NOT NULL,
  tint         VARCHAR(30)   NOT NULL DEFAULT 'eucalyptus',
  sort_order   INTEGER       NOT NULL DEFAULT 0,
  active       BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
ALTER TABLE programmes ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- CMS: yoga_styles
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS yoga_styles (
  id                        VARCHAR(100)  PRIMARY KEY,
  name                      VARCHAR(100)  NOT NULL,
  category                  VARCHAR(100)  NOT NULL,
  best_for                  VARCHAR(300)  NOT NULL,
  description               TEXT          NOT NULL,
  fits_programmes           VARCHAR(300)  NOT NULL DEFAULT '',
  recommended_teacher_slug  VARCHAR(100),
  sort_order                INTEGER       NOT NULL DEFAULT 0,
  active                    BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at                TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at                TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
ALTER TABLE yoga_styles ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- CMS: faqs
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS faqs (
  id          VARCHAR(100)  PRIMARY KEY,
  question    VARCHAR(500)  NOT NULL,
  answer      TEXT          NOT NULL,
  sort_order  INTEGER       NOT NULL DEFAULT 0,
  active      BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- CMS: blog_posts
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS blog_posts (
  id                   VARCHAR(100)  PRIMARY KEY,
  title                VARCHAR(400)  NOT NULL,
  slug                 VARCHAR(200)  NOT NULL UNIQUE,
  category             VARCHAR(100)  NOT NULL,
  excerpt              TEXT          NOT NULL,
  content              TEXT          NOT NULL,
  cover_image          VARCHAR(500)  NOT NULL DEFAULT '',
  cover_alt            VARCHAR(300)  NOT NULL DEFAULT '',
  author_teacher_slug  VARCHAR(100),
  published_date       VARCHAR(50)   NOT NULL DEFAULT '',
  read_time            VARCHAR(50)   NOT NULL DEFAULT '',
  featured             BOOLEAN       NOT NULL DEFAULT FALSE,
  status               blog_status   NOT NULL DEFAULT 'draft',
  created_at           TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- CMS: site_content
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS site_content (
  key        VARCHAR(100)  PRIMARY KEY,
  value      JSONB         NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- audit_log
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_log (
  id            VARCHAR(36)  PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id      VARCHAR(36)  NOT NULL REFERENCES profiles(id),
  action        VARCHAR(100) NOT NULL,
  target_table  VARCHAR(100),
  target_id     VARCHAR(100),
  diff          JSONB,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Indexes (IF NOT EXISTS — safe to re-run)
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_bookings_teacher_starts ON bookings (teacher_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_bookings_client_email   ON bookings (client_email);
CREATE INDEX IF NOT EXISTS idx_bookings_status         ON bookings (status);
CREATE INDEX IF NOT EXISTS idx_bookings_starts_at      ON bookings (starts_at);
CREATE INDEX IF NOT EXISTS idx_avail_rules_teacher     ON availability_rules (teacher_id, weekday);
CREATE INDEX IF NOT EXISTS idx_avail_exc_teacher_date  ON availability_exceptions (teacher_id, date);
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug         ON blog_posts (slug) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS idx_blog_posts_category     ON blog_posts (category) WHERE status = 'published';

-- ---------------------------------------------------------------------------
-- Updated_at trigger function + triggers
-- CREATE OR REPLACE FUNCTION is idempotent.
-- CREATE OR REPLACE TRIGGER (Postgres 14+) is idempotent.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_profiles_updated   BEFORE UPDATE ON profiles   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trg_teachers_updated   BEFORE UPDATE ON teachers   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trg_bookings_updated   BEFORE UPDATE ON bookings   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trg_programmes_updated BEFORE UPDATE ON programmes FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trg_faqs_updated       BEFORE UPDATE ON faqs       FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trg_blog_updated       BEFORE UPDATE ON blog_posts FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE OR REPLACE TRIGGER trg_yoga_updated       BEFORE UPDATE ON yoga_styles FOR EACH ROW EXECUTE FUNCTION set_updated_at();
