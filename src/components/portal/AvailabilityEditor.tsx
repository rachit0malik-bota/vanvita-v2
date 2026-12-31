'use client';

import { useEffect, useState } from 'react';
import {
  Layout,
  LayoutContent,
  LayoutHeader,
  VStack,
  HStack,
  StackItem,
} from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Section } from '@astryxdesign/core/Section';
import { List, ListItem } from '@astryxdesign/core/List';
import { Button } from '@astryxdesign/core/Button';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Icon } from '@astryxdesign/core/Icon';
import { DateInput } from '@astryxdesign/core/DateInput';
import { Selector } from '@astryxdesign/core/Selector';
import { Banner } from '@astryxdesign/core/Banner';
import { Token } from '@astryxdesign/core/Token';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { FormLayout } from '@astryxdesign/core/FormLayout';
import { ToggleButton, ToggleButtonGroup } from '@astryxdesign/core/ToggleButton';
import type { ISODateString } from '@astryxdesign/core/Calendar';
import {
  getBrowserTimeZone,
  getTimeZoneAbbreviation,
  getZonedParts,
  localWindowToUtc,
  utcWindowToLocal,
} from '@/lib/availabilityTimezone';

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

interface Rule {
  id: string;
  weekday: number;
  startTime: string;
  endTime: string;
}

interface Exception {
  id: string;
  kind: 'blocked' | 'extra';
  date: string;
  startTime?: string | null;
  endTime?: string | null;
  note?: string | null;
}

interface DayHours {
  weekday: number;
  enabled: boolean;
  startTime: string;
  endTime: string;
}

interface Props {
  teacherId: string;
  initialRules: Rule[];
  initialExceptions: Exception[];
}

function hhmm(value: string) {
  return value.slice(0, 5);
}

function formatTimeLabel(value: string) {
  const time = hhmm(value);
  const hour = Number(time.slice(0, 2));
  const period = hour < 12 ? 'AM' : 'PM';
  return `${time} ${period}`;
}

function halfHourTimes(current?: string) {
  const times = Array.from({ length: 48 }, (_, index) => {
    const minutes = index * 30;
    const hour = String(Math.floor(minutes / 60)).padStart(2, '0');
    const minute = String(minutes % 60).padStart(2, '0');
    return `${hour}:${minute}`;
  });
  const extra = current ? hhmm(current) : '';
  if (extra && !times.includes(extra)) times.push(extra);
  return times.sort();
}

function TimeSelect({
  label,
  value,
  timezone,
  onChange,
}: {
  label: string;
  value: string;
  timezone: string;
  onChange: (value: string) => void;
}) {
  const times = halfHourTimes(value).map((time) => ({
    value: time,
    label: formatTimeLabel(time),
  }));
  const options = [
    { type: 'section' as const, title: 'AM', options: times.filter((time) => time.value < '12:00') },
    { type: 'section' as const, title: 'PM', options: times.filter((time) => time.value >= '12:00') },
  ];

  return (
    <Selector
      label={label}
      value={hhmm(value)}
      onChange={onChange}
      options={options}
      placeholder={`00:00 AM (${timezone})`}
      renderValue={(option) => `${option.label} (${timezone})`}
    />
  );
}

function emptyWeek(): DayHours[] {
  return WEEKDAYS.map((_, weekday) => ({
    weekday,
    enabled: false,
    startTime: '09:00',
    endTime: '17:00',
  }));
}

function bulkTimesFromWeek(week: DayHours[]) {
  const firstOpen = week.find((day) => day.enabled);
  return {
    startTime: firstOpen?.startTime ?? '09:00',
    endTime: firstOpen?.endTime ?? '17:00',
  };
}

function weekFromRules(rules: Rule[], timeZone: string): DayHours[] {
  const week = emptyWeek();
  for (const rule of rules) {
    const local = utcWindowToLocal(rule, timeZone);
    week[local.weekday] = {
      weekday: local.weekday,
      enabled: true,
      startTime: local.startTime,
      endTime: local.endTime,
    };
  }
  return week;
}

export function AvailabilityEditor({ teacherId, initialRules, initialExceptions }: Props) {
  const [timezone, setTimezone] = useState<string | null>(null);
  const [days, setDays] = useState<DayHours[]>(emptyWeek);
  const [draft, setDraft] = useState<DayHours[]>(emptyWeek);
  const [isEditing, setIsEditing] = useState(false);
  const [bulkDays, setBulkDays] = useState<string[]>([]);
  const [bulkStart, setBulkStart] = useState('09:00');
  const [bulkEnd, setBulkEnd] = useState('17:00');
  const [exceptions, setExceptions] = useState<Exception[]>(initialExceptions);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [exceptionDate, setExceptionDate] = useState<ISODateString>(
    new Date().toISOString().slice(0, 10) as ISODateString,
  );
  const [exceptionKind, setExceptionKind] = useState<'blocked' | 'extra'>('blocked');

  useEffect(() => {
    const tz = getBrowserTimeZone();
    const week = weekFromRules(initialRules, tz);
    const bulk = bulkTimesFromWeek(week);
    setTimezone(tz);
    setDays(week);
    setDraft(week);
    setBulkDays(week.filter((day) => day.enabled).map((day) => String(day.weekday)));
    setBulkStart(bulk.startTime);
    setBulkEnd(bulk.endTime);
    setExceptionDate(getZonedParts(new Date(), tz).date as ISODateString);
    // Convert once from the UTC rows loaded with the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasAvailability = days.some((day) => day.enabled);
  const timezoneLabel = timezone ? getTimeZoneAbbreviation(timezone) : '';

  function startEditing() {
    const bulk = bulkTimesFromWeek(days);
    setDraft(days);
    setBulkDays(days.filter((day) => day.enabled).map((day) => String(day.weekday)));
    setBulkStart(bulk.startTime);
    setBulkEnd(bulk.endTime);
    setIsEditing(true);
    setError('');
  }

  function cancelEditing() {
    const bulk = bulkTimesFromWeek(days);
    setDraft(days);
    setBulkDays(days.filter((day) => day.enabled).map((day) => String(day.weekday)));
    setBulkStart(bulk.startTime);
    setBulkEnd(bulk.endTime);
    setIsEditing(false);
    setError('');
  }

  function setSelectedDays(values: string[]) {
    setBulkDays(values);
    setDraft((current) =>
      current.map((day) => {
        const enabled = values.includes(String(day.weekday));
        const newlyEnabled = enabled && !day.enabled;
        return {
          ...day,
          enabled,
          startTime: newlyEnabled ? hhmm(bulkStart) : day.startTime,
          endTime: newlyEnabled ? hhmm(bulkEnd) : day.endTime,
        };
      }),
    );
  }

  function applyBulkTimes() {
    setDraft((current) =>
      current.map((day) =>
        bulkDays.includes(String(day.weekday))
          ? { ...day, enabled: true, startTime: hhmm(bulkStart), endTime: hhmm(bulkEnd) }
          : day,
      ),
    );
  }

  function updateDay(weekday: number, field: 'startTime' | 'endTime', value: string) {
    setDraft((current) =>
      current.map((day) => (day.weekday === weekday ? { ...day, [field]: hhmm(value) } : day)),
    );
  }

  async function saveAvailability() {
    if (!timezone) return;
    const enabled = draft.filter((day) => day.enabled);
    if (enabled.length === 0) {
      setError('Select at least one day.');
      return;
    }
    if (enabled.some((day) => !day.startTime || !day.endTime || day.startTime === day.endTime)) {
      setError('Each open day needs a start time and an end time.');
      return;
    }

    setSaving(true);
    setError('');
    const windows = enabled.map((day) =>
      localWindowToUtc(
        { weekday: day.weekday, startTime: hhmm(day.startTime), endTime: hhmm(day.endTime) },
        timezone,
      ),
    );

    const res = await fetch('/api/availability/rules', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacherId, windows }),
    });

    if (res.ok) {
      const data = await res.json();
      const week = weekFromRules(data.rules ?? [], timezone);
      const bulk = bulkTimesFromWeek(week);
      setDays(week);
      setDraft(week);
      setBulkDays(week.filter((day) => day.enabled).map((day) => String(day.weekday)));
      setBulkStart(bulk.startTime);
      setBulkEnd(bulk.endTime);
      setIsEditing(false);
      setMessage('Availability saved.');
    } else {
      setError('Could not save availability.');
    }
    setSaving(false);
  }

  async function addException() {
    setSaving(true);
    setError('');
    const res = await fetch('/api/availability/exceptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacherId, kind: exceptionKind, date: exceptionDate }),
    });
    if (res.ok) {
      const data = await res.json();
      setExceptions((current) => [...current, data.exception]);
    } else {
      setError('Could not add this exception.');
    }
    setSaving(false);
  }

  async function deleteException(id: string) {
    setSaving(true);
    setError('');
    const res = await fetch(`/api/availability/exceptions/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setExceptions((current) => current.filter((ex) => ex.id !== id));
    } else {
      setError('Could not remove this exception.');
    }
    setSaving(false);
  }

  return (
    <Layout
      height="fill"
      contentWidth={960}
      header={
        <LayoutHeader hasDivider padding={4}>
          <HStack gap={3} vAlign="center">
            <StackItem size="fill">
              <VStack gap={1}>
                <Heading level={1}>My Availability</Heading>
                <Text color="secondary">
                  {timezone
                    ? `All times are in your device timezone: ${timezoneLabel}`
                    : 'Loading times in your device timezone…'}
                </Text>
              </VStack>
            </StackItem>
            {timezone && hasAvailability && !isEditing ? (
              <Button label="Edit availability" variant="primary" onClick={startEditing} />
            ) : null}
          </HStack>
        </LayoutHeader>
      }
      content={
        <LayoutContent role="main" padding={4} label="Availability">
          <VStack gap={6}>
            {message ? (
              <Banner
                status="success"
                title={message}
                collapsible={false}
                isDismissable
                onDismiss={() => setMessage('')}
              />
            ) : null}
            {error ? (
              <Banner
                status="error"
                title={error}
                collapsible={false}
                isDismissable
                onDismiss={() => setError('')}
              />
            ) : null}

            {!timezone ? (
              <Text color="secondary">Loading times in your device timezone…</Text>
            ) : null}

            {timezone && !hasAvailability && !isEditing ? (
              <EmptyState
                title="No availability set"
                description="Configure the days and hours you are available."
                actions={
                  <Button label="Configure availability" variant="primary" onClick={startEditing} />
                }
              />
            ) : null}

            {timezone && hasAvailability && !isEditing ? (
              <Section>
                <VStack gap={4}>
                  <VStack gap={1}>
                    <Heading level={2}>Weekly schedule</Heading>
                    <Text color="secondary">These are your current available hours.</Text>
                  </VStack>
                  <List hasDividers density="balanced">
                    {days.map((day) => (
                      <ListItem
                        key={WEEKDAYS[day.weekday]}
                        label={WEEKDAYS[day.weekday]}
                        description={
                          day.enabled
                            ? `${formatTimeLabel(day.startTime)} – ${formatTimeLabel(day.endTime)}`
                            : 'Not available'
                        }
                      />
                    ))}
                  </List>
                </VStack>
              </Section>
            ) : null}

            {timezone && isEditing ? (
              <VStack gap={6}>
                <Section>
                  <VStack gap={4}>
                    <VStack gap={1}>
                      <Heading level={2}>Select days</Heading>
                      <Text color="secondary">
                        Choose the days you are available, Monday to Sunday.
                      </Text>
                    </VStack>
                    <ToggleButtonGroup
                      label="Available days"
                      type="multiple"
                      value={bulkDays}
                      onChange={(value) => setSelectedDays(Array.isArray(value) ? value : [])}
                    >
                      {WEEKDAYS.map((day, index) => (
                        <ToggleButton key={day} value={String(index)} label={day} />
                      ))}
                    </ToggleButtonGroup>
                  </VStack>
                </Section>

                <Section>
                  <VStack gap={4}>
                    <VStack gap={1}>
                      <Heading level={2}>Set time for selected days</Heading>
                      <Text color="secondary">
                        Apply one start and end time to every selected day, then adjust a single day
                        below if needed.
                      </Text>
                    </VStack>
                    <FormLayout direction="horizontal">
                      <TimeSelect
                        label="Start time"
                        value={bulkStart}
                        timezone={timezoneLabel}
                        onChange={(value) => setBulkStart(hhmm(value))}
                      />
                      <TimeSelect
                        label="End time"
                        value={bulkEnd}
                        timezone={timezoneLabel}
                        onChange={(value) => setBulkEnd(hhmm(value))}
                      />
                      <Button
                        label="Apply to selected days"
                        variant="secondary"
                        isDisabled={bulkDays.length === 0}
                        onClick={applyBulkTimes}
                      />
                    </FormLayout>
                  </VStack>
                </Section>

                <Section>
                  <VStack gap={4}>
                    <VStack gap={1}>
                      <Heading level={2}>Hours by day</Heading>
                      <Text color="secondary">
                        Edit one day at a time. Unselected days stay unavailable.
                      </Text>
                    </VStack>
                    {draft.map((day) => (
                      <HStack key={WEEKDAYS[day.weekday]} gap={3} vAlign="end" wrap="wrap">
                        <StackItem size="fill">
                          <Text weight="semibold">{WEEKDAYS[day.weekday]}</Text>
                        </StackItem>
                        {day.enabled ? (
                          <>
                            <TimeSelect
                              label={`${WEEKDAYS[day.weekday]} start`}
                              value={day.startTime}
                              timezone={timezoneLabel}
                              onChange={(value) => updateDay(day.weekday, 'startTime', value)}
                            />
                            <TimeSelect
                              label={`${WEEKDAYS[day.weekday]} end`}
                              value={day.endTime}
                              timezone={timezoneLabel}
                              onChange={(value) => updateDay(day.weekday, 'endTime', value)}
                            />
                          </>
                        ) : (
                          <Text color="secondary">Not available</Text>
                        )}
                      </HStack>
                    ))}
                  </VStack>
                </Section>

                <HStack gap={3}>
                  <Button
                    label="Save availability"
                    variant="primary"
                    isLoading={saving}
                    onClick={saveAvailability}
                  />
                  {hasAvailability ? (
                    <Button
                      label="Cancel"
                      variant="secondary"
                      isDisabled={saving}
                      onClick={cancelEditing}
                    />
                  ) : null}
                </HStack>
              </VStack>
            ) : null}

            {timezone && hasAvailability ? (
              <Section>
                <VStack gap={4}>
                  <VStack gap={1}>
                    <Heading level={2}>Time-off and extra days</Heading>
                    <Text color="secondary">Block a date, or add an extra available day.</Text>
                  </VStack>

                  <HStack gap={3} vAlign="end" wrap="wrap">
                    <DateInput
                      label="Date"
                      value={exceptionDate}
                      onChange={(value) => {
                        if (value) setExceptionDate(value);
                      }}
                    />
                    <Selector
                      label="Type"
                      value={exceptionKind}
                      onChange={(value) => setExceptionKind(value as 'blocked' | 'extra')}
                      options={[
                        { value: 'blocked', label: 'Blocked' },
                        { value: 'extra', label: 'Extra' },
                      ]}
                    />
                    <Button
                      label="Add exception"
                      variant="primary"
                      isDisabled={saving}
                      onClick={addException}
                    />
                  </HStack>

                  {exceptions.length === 0 ? (
                    <EmptyState
                      title="No exceptions set"
                      description="Blocked dates and extra days will appear here."
                      isCompact
                    />
                  ) : (
                    <List hasDividers density="balanced">
                      {exceptions.map((ex) => (
                        <ListItem
                          key={ex.id}
                          label={ex.date}
                          description={
                            [ex.startTime && ex.endTime ? `${ex.startTime} – ${ex.endTime}` : null, ex.note]
                              .filter(Boolean)
                              .join(' · ') || undefined
                          }
                          startContent={
                            <Token
                              label={ex.kind === 'blocked' ? 'Blocked' : 'Extra'}
                              color={ex.kind === 'blocked' ? 'red' : 'green'}
                              size="sm"
                            />
                          }
                          endContent={
                            <IconButton
                              label="Remove exception"
                              variant="ghost"
                              icon={<Icon icon="close" />}
                              isDisabled={saving}
                              onClick={() => deleteException(ex.id)}
                            />
                          }
                        />
                      ))}
                    </List>
                  )}
                </VStack>
              </Section>
            ) : null}
          </VStack>
        </LayoutContent>
      }
    />
  );
}
