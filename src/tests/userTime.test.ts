import { describe, expect, it } from 'vitest';
import { formatUserTime, formatUserTimeRange } from '../lib/userTime';

const INSTANT = '2026-12-31T03:30:00.000Z';

describe('formatUserTime', () => {
  it('shows a UTC instant in Asia/Kolkata', () => {
    expect(formatUserTime(INSTANT, { variant: 'time', timeZone: 'Asia/Kolkata' })).toBe('09:00 AM');
    expect(formatUserTime(INSTANT, { variant: 'dateShort', timeZone: 'Asia/Kolkata' })).toBe('Dec 31');
  });

  it('shows the same instant in America/New_York', () => {
    expect(formatUserTime(INSTANT, { variant: 'time', timeZone: 'America/New_York' })).toBe('10:30 PM');
    expect(formatUserTime(INSTANT, { variant: 'dateShort', timeZone: 'America/New_York' })).toBe('Dec 30');
  });

  it('appends a timezone abbreviation when asked', () => {
    expect(
      formatUserTime(INSTANT, { variant: 'time', timeZone: 'Asia/Kolkata', showZone: true }),
    ).toBe('09:00 AM IST');
  });

  it('formats a session range in the requested zone', () => {
    expect(
      formatUserTimeRange(INSTANT, '2026-12-31T04:20:00.000Z', { timeZone: 'Asia/Kolkata' }),
    ).toBe('09:00 AM – 09:50 AM');
  });

  it('returns an empty string for invalid values', () => {
    expect(formatUserTime(null)).toBe('');
    expect(formatUserTime('not-a-date')).toBe('');
  });
});
