import { describe, expect, it } from 'vitest';
import {
  getTimeZoneAbbreviation,
  getTimeZoneDisplayName,
  localWindowToUtc,
  utcWindowToLocal,
} from '../lib/availabilityTimezone';

const WINTER = new Date('2026-01-05T12:00:00.000Z'); // Monday

describe('availability timezone conversion', () => {
  it('keeps UTC windows unchanged', () => {
    const local = utcWindowToLocal(
      { weekday: 0, startTime: '09:00', endTime: '17:00' },
      'UTC',
      WINTER,
    );
    expect(local).toEqual({ weekday: 0, startTime: '09:00', endTime: '17:00' });
  });

  it('shows a UTC window in Asia/Kolkata', () => {
    const local = utcWindowToLocal(
      { weekday: 0, startTime: '03:30', endTime: '11:30' },
      'Asia/Kolkata',
      WINTER,
    );
    expect(local).toEqual({ weekday: 0, startTime: '09:00', endTime: '17:00' });
  });

  it('stores a Kolkata window as UTC', () => {
    const utc = localWindowToUtc(
      { weekday: 0, startTime: '09:00', endTime: '17:00' },
      'Asia/Kolkata',
      WINTER,
    );
    expect(utc).toEqual({ weekday: 0, startTime: '03:30', endTime: '11:30' });
  });

  it('rolls the UTC weekday when local evening crosses midnight UTC', () => {
    const utc = localWindowToUtc(
      { weekday: 0, startTime: '18:00', endTime: '22:00' },
      'America/Los_Angeles',
      WINTER,
    );
    expect(utc).toEqual({ weekday: 1, startTime: '02:00', endTime: '06:00' });
  });

  it('round-trips an overnight UTC window back to the local day', () => {
    const local = utcWindowToLocal(
      { weekday: 0, startTime: '12:00', endTime: '01:00' },
      'America/New_York',
      WINTER,
    );
    expect(local).toEqual({ weekday: 0, startTime: '07:00', endTime: '20:00' });
  });
});

describe('timezone abbreviations', () => {
  it('shows India zones as IST', () => {
    expect(getTimeZoneAbbreviation('Asia/Kolkata')).toBe('IST');
    expect(getTimeZoneAbbreviation('Asia/Calcutta')).toBe('IST');
  });

  it('shows a short name for US Eastern time', () => {
    expect(getTimeZoneAbbreviation('America/New_York', WINTER)).toBe('EST');
  });

  it('shows the full India timezone name', () => {
    expect(getTimeZoneDisplayName('Asia/Calcutta')).toBe('IST (India Standard Time)');
  });
});
