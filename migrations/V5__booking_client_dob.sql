-- V5__booking_client_dob.sql
-- Store the client's date of birth on public booking requests.

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS client_dob VARCHAR(10);
