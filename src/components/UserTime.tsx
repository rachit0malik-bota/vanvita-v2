'use client';

import { useSyncExternalStore } from 'react';
import { getBrowserTimeZone } from '../lib/availabilityTimezone';
import {
  formatUserTime,
  formatUserTimeRange,
  parseUserTime,
  toUserTimeIso,
  type UserTimeValue,
  type UserTimeVariant,
} from '../lib/userTime';

function subscribe() {
  return () => {};
}

export function useUserTimeZone() {
  return useSyncExternalStore(subscribe, getBrowserTimeZone, () => '');
}

interface UserTimeProps {
  value: UserTimeValue;
  variant?: UserTimeVariant;
  showZone?: boolean;
  className?: string;
  fallback?: string;
  timeZone?: string;
}

export function UserTime({
  value,
  variant = 'datetime',
  showZone = false,
  className,
  fallback = '—',
  timeZone: timeZoneOverride,
}: UserTimeProps) {
  const visitorTimeZone = useUserTimeZone();
  const timeZone = timeZoneOverride || visitorTimeZone;
  const date = parseUserTime(value);
  const iso = toUserTimeIso(value);

  if (!date) {
    return <time className={className}>{fallback}</time>;
  }

  const label = timeZone
    ? formatUserTime(date, { variant, timeZone, showZone })
    : fallback;

  return (
    <time className={className} dateTime={iso} title={timeZone || undefined} suppressHydrationWarning>
      {label}
    </time>
  );
}

interface UserTimeRangeProps {
  start: UserTimeValue;
  end: UserTimeValue;
  showZone?: boolean;
  className?: string;
  fallback?: string;
  timeZone?: string;
}

export function UserTimeRange({
  start,
  end,
  showZone = false,
  className,
  fallback = '—',
  timeZone: timeZoneOverride,
}: UserTimeRangeProps) {
  const visitorTimeZone = useUserTimeZone();
  const timeZone = timeZoneOverride || visitorTimeZone;
  const startDate = parseUserTime(start);
  const endDate = parseUserTime(end);
  const iso = toUserTimeIso(start);

  if (!startDate && !endDate) {
    return <time className={className}>{fallback}</time>;
  }

  const label = timeZone
    ? formatUserTimeRange(start, end, { timeZone, showZone })
    : fallback;

  return (
    <time className={className} dateTime={iso} title={timeZone || undefined} suppressHydrationWarning>
      {label}
    </time>
  );
}
