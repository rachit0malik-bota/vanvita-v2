'use client';

import { useMemo, useState } from 'react';
import {
  Layout,
  LayoutContent,
  LayoutHeader,
  VStack,
  HStack,
} from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { TabList, Tab } from '@astryxdesign/core/TabList';
import { Table, useTableRowExpansion, proportional, pixel } from '@astryxdesign/core/Table';
import type { TableColumn } from '@astryxdesign/core/Table';
import { Link } from '@astryxdesign/core/Link';
import { Button } from '@astryxdesign/core/Button';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { TextArea } from '@astryxdesign/core/TextArea';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Banner } from '@astryxdesign/core/Banner';
import { UserTime, UserTimeRange, useUserTimeZone } from '../UserTime';

interface Booking {
  id: string;
  referenceCode: string;
  sessionTypeId: string;
  clientName: string;
  clientEmail: string;
  startsAt: Date | string;
  endsAt: Date | string;
  status: string;
  notes: string;
  joinUrl: string | null | undefined;
  teacherNotes: string | null | undefined;
}

interface SessionRow extends Record<string, unknown> {
  id: string;
  referenceCode: string;
  sessionTypeId: string;
  clientName: string;
  clientEmail: string;
  startsAt: Date | string;
  endsAt: Date | string;
  status: string;
  notes: string;
  joinUrl: string | null | undefined;
  teacherNotes: string | null | undefined;
}

interface SessionsListProps {
  upcoming: Booking[];
  past: Booking[];
}

const STATUS_DOT: Record<string, 'success' | 'warning' | 'error' | 'accent' | 'neutral'> = {
  confirmed: 'success',
  pending: 'warning',
  completed: 'accent',
  cancelled: 'error',
  no_show: 'neutral',
};

export function SessionsList({ upcoming, past }: SessionsListProps) {
  const userTimeZone = useUserTimeZone();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set());
  const [statusById, setStatusById] = useState<Record<string, string>>({});
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const source = tab === 'upcoming' ? upcoming : past;
  const rows: SessionRow[] = source.map((booking) => ({
    ...booking,
    status: statusById[booking.id] ?? booking.status,
    teacherNotes: notesById[booking.id] ?? booking.teacherNotes ?? '',
  }));

  async function handleStatusUpdate(booking: SessionRow, newStatus: 'completed' | 'no_show') {
    setUpdatingId(booking.id);
    setMessage('');
    try {
      const res = await fetch('/api/sessions/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: booking.id,
          status: newStatus,
          teacherNotes: notesById[booking.id] ?? booking.teacherNotes ?? '',
        }),
      });
      if (res.ok) {
        setStatusById((current) => ({ ...current, [booking.id]: newStatus }));
      } else {
        setMessage('Could not update this session.');
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function saveNotes(booking: SessionRow) {
    setUpdatingId(booking.id);
    setMessage('');
    try {
      const res = await fetch('/api/sessions/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: booking.id,
          status: statusById[booking.id] ?? booking.status,
          teacherNotes: notesById[booking.id] ?? booking.teacherNotes ?? '',
        }),
      });
      if (!res.ok) {
        setMessage('Notes could not be saved for this session status.');
      }
    } finally {
      setUpdatingId(null);
    }
  }

  const expansion = useTableRowExpansion<SessionRow>({
    expandedKeys,
    onToggle: (key) => {
      setExpandedKeys((current) => {
        const next = new Set(current);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return next;
      });
    },
    getRowKey: (item) => item.id,
    getRowLabel: (item) => item.clientName,
    hasRowClickExpansion: true,
    panelVariant: 'muted',
    renderExpanded: (booking) => {
      const canUpdate = booking.status === 'confirmed' || booking.status === 'pending';
      const notes = notesById[booking.id] ?? booking.teacherNotes ?? '';
      return (
        <VStack gap={4} padding={4}>
          <HStack gap={6} wrap="wrap">
            <VStack gap={1}>
              <Text type="supporting" color="secondary">
                Email
              </Text>
              <Text>{booking.clientEmail}</Text>
            </VStack>
            <VStack gap={1}>
              <Text type="supporting" color="secondary">
                Reference
              </Text>
              <Text type="code">{booking.referenceCode}</Text>
            </VStack>
            <VStack gap={1}>
              <Text type="supporting" color="secondary">
                Session
              </Text>
              <Link href={`/portal/sessions/${booking.id}`}>Open details</Link>
            </VStack>
          </HStack>
          {booking.notes ? (
            <VStack gap={1}>
              <Text type="supporting" color="secondary">
                Client notes
              </Text>
              <Text>{booking.notes}</Text>
            </VStack>
          ) : null}
          <TextArea
            label="My notes"
            value={notes}
            onChange={(value) => setNotesById((current) => ({ ...current, [booking.id]: value }))}
            placeholder="Add session notes…"
            rows={3}
            width="100%"
          />
          <HStack gap={2} wrap="wrap">
            <Button
              label={updatingId === booking.id ? 'Saving…' : 'Save notes'}
              variant="secondary"
              isLoading={updatingId === booking.id}
              onClick={() => saveNotes(booking)}
            />
            {canUpdate ? (
              <>
                <Button
                  label="Mark completed"
                  variant="primary"
                  isLoading={updatingId === booking.id}
                  onClick={() => handleStatusUpdate(booking, 'completed')}
                />
                <Button
                  label="No-show"
                  variant="secondary"
                  isLoading={updatingId === booking.id}
                  onClick={() => handleStatusUpdate(booking, 'no_show')}
                />
              </>
            ) : null}
          </HStack>
        </VStack>
      );
    },
  });

  const plugins = useMemo(() => ({ expansion }), [expansion]);

  const columns: TableColumn<SessionRow>[] = [
    {
      key: 'when',
      header: 'When',
      width: proportional(1, { minWidth: 160 }),
      renderCell: (booking) => (
        <VStack gap={0.5}>
          <Text weight="medium">
            <UserTime value={booking.startsAt} variant="date" />
          </Text>
          <Text type="supporting" color="secondary">
            <UserTimeRange start={booking.startsAt} end={booking.endsAt} showZone />
          </Text>
        </VStack>
      ),
    },
    {
      key: 'clientName',
      header: 'Client',
      width: proportional(1, { minWidth: 140 }),
      renderCell: (booking) => (
        <Link href={`/portal/sessions/${booking.id}`}>{booking.clientName}</Link>
      ),
    },
    {
      key: 'sessionTypeId',
      header: 'Session',
      width: proportional(1, { minWidth: 120 }),
      renderCell: (booking) => (
        <Text>{booking.sessionTypeId.replace(/-/g, ' ')}</Text>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: pixel(140),
      renderCell: (booking) => (
        <HStack gap={2} vAlign="center">
          <StatusDot
            variant={STATUS_DOT[booking.status] ?? 'neutral'}
            label={booking.status.replace('_', ' ')}
          />
          <Text>{booking.status.replace('_', ' ')}</Text>
        </HStack>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: pixel(120),
      renderCell: (booking) => {
        const canUpdate = booking.status === 'confirmed' || booking.status === 'pending';
        if (booking.joinUrl && canUpdate) {
          return (
            <Button
              label="Join"
              variant="primary"
              size="sm"
              href={booking.joinUrl}
              target="_blank"
              rel="noopener noreferrer"
            />
          );
        }
        return (
          <Link href={`/portal/sessions/${booking.id}`} type="supporting">
            Details
          </Link>
        );
      },
    },
  ];

  return (
    <Layout
      height="fill"
      header={
        <LayoutHeader hasDivider padding={4}>
          <VStack gap={4}>
            <VStack gap={1}>
              <Heading level={1}>My Sessions</Heading>
              <Text color="secondary">
                All times shown in your local timezone
                {userTimeZone ? ` (${userTimeZone})` : ''}
              </Text>
            </VStack>
            <TabList
              value={tab}
              onChange={(value) => setTab(value as 'upcoming' | 'past')}
            >
              <Tab value="upcoming" label={`Upcoming (${upcoming.length})`} />
              <Tab value="past" label={`Past (${past.length})`} />
            </TabList>
            {message ? (
              <Banner status="error" title={message} collapsible={false} />
            ) : null}
          </VStack>
        </LayoutHeader>
      }
      content={
        <LayoutContent role="main" padding={0} label="Sessions">
          <Table<SessionRow>
            data={rows}
            columns={columns}
            idKey="id"
            density="balanced"
            dividers="rows"
            hasHover
            plugins={plugins}
            emptyState={
              <EmptyState
                title={`No ${tab} sessions`}
                description="New bookings will appear here."
              />
            }
          />
        </LayoutContent>
      }
    />
  );
}
