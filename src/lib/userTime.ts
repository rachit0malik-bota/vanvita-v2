import { getBrowserTimeZone, getTimeZoneAbbreviation } from './availabilityTimezone';

export type UserTimeValue = Date | string | number | null | undefined;

export type UserTimeVariant =
  | 'date'
  | 'dateShort'
  | 'dateLong'
  | 'dateWeekday'
  | 'time'
  | 'datetime'
  | 'datetimeWeekday';

const VARIANT_OPTIONS: Record<UserTimeVariant, Intl.DateTimeFormatOptions> = {
  date: { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' },
  dateShort: { day: 'numeric', month: 'short' },
  dateLong: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
  dateWeekday: { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' },
  time: { hour: '2-digit', minute: '2-digit', hour12: true },
  datetime: {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  },
  datetimeWeekday: {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  },
};

export function parseUserTime(value: UserTimeValue): Date | null {
  if (value == null || value === '') return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function toUserTimeIso(value: UserTimeValue): string | undefined {
  return parseUserTime(value)?.toISOString();
}

export function resolveUserTimeZone(timeZone?: string | null) {
  const zone = timeZone?.trim();
  return zone || getBrowserTimeZone();
}

export function formatUserTime(
  value: UserTimeValue,
  options: {
    variant?: UserTimeVariant;
    timeZone?: string | null;
    showZone?: boolean;
  } = {},
): string {
  const date = parseUserTime(value);
  if (!date) return '';

  const timeZone = resolveUserTimeZone(options.timeZone);
  const variant = options.variant ?? 'datetime';

  try {
    const label = new Intl.DateTimeFormat('en-US', {
      ...VARIANT_OPTIONS[variant],
      timeZone,
    }).format(date);

    if (!options.showZone) return label;
    const abbr = getTimeZoneAbbreviation(timeZone, date);
    return abbr ? `${label} ${abbr}` : label;
  } catch {
    return date.toISOString();
  }
}

export function formatUserTimeRange(
  start: UserTimeValue,
  end: UserTimeValue,
  options: {
    timeZone?: string | null;
    showZone?: boolean;
  } = {},
): string {
  const startLabel = formatUserTime(start, { ...options, variant: 'time', showZone: false });
  const endLabel = formatUserTime(end, { ...options, variant: 'time', showZone: options.showZone });
  if (!startLabel) return endLabel;
  if (!endLabel) return startLabel;
  return `${startLabel} – ${endLabel}`;
}
