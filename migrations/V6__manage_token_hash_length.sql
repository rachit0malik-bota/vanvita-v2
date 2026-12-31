-- V6__manage_token_hash_length.sql
-- HMAC-SHA256 hex hashes are 64 characters.

ALTER TABLE bookings
  ALTER COLUMN manage_token_hash TYPE VARCHAR(64);
