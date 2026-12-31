import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '../../../../../server/auth/session';
import { getPortalTeacher } from '../../../../../server/teachers';
import { db, bookings, sessionTypes } from '../../../../../db';
import { and, eq } from 'drizzle-orm';
import {
  Layout,
  LayoutContent,
  LayoutHeader,
  VStack,
  HStack,
  StackItem,
} from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Link } from '@astryxdesign/core/Link';
import { Button } from '@astryxdesign/core/Button';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Section } from '@astryxdesign/core/Section';
import { Grid } from '@astryxdesign/core/Grid';
import { UserTime, UserTimeRange } from '../../../../../components/UserTime';

export const metadata: Metadata = { title: 'Session Detail' };

interface Props {
  params: Promise<{ id: string }>;
}

const STATUS_DOT: Record<string, 'success' | 'warning' | 'error' | 'accent' | 'neutral'> = {
  confirmed: 'success',
  pending: 'warning',
  completed: 'accent',
  cancelled: 'error',
  no_show: 'neutral',
};

export default async function SessionDetailPage({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect('/portal/login');

  const teacher = await getPortalTeacher(user);
  if (!teacher) notFound();

  const [booking] = await db
    .select()
    .from(bookings)
    .where(and(eq(bookings.id, id), eq(bookings.teacherId, teacher.id)))
    .limit(1);

  if (!booking) notFound();

  const [sessionType] = await db
    .select()
    .from(sessionTypes)
    .where(eq(sessionTypes.id, booking.sessionTypeId))
    .limit(1);

  return (
    <Layout
      height="fill"
      contentWidth={960}
      header={
        <LayoutHeader hasDivider padding={4}>
          <VStack gap={2}>
            <Link href="/portal/sessions" type="supporting">
              Back to sessions
            </Link>
            <HStack gap={3} vAlign="center" wrap="wrap">
              <StackItem size="fill">
                <VStack gap={1}>
                  <Text type="supporting" color="secondary">
                    {sessionType?.label ?? booking.sessionTypeId}
                  </Text>
                  <Heading level={1}>{booking.clientName}</Heading>
                </VStack>
              </StackItem>
              <HStack gap={2} vAlign="center">
                <StatusDot
                  variant={STATUS_DOT[booking.status] ?? 'neutral'}
                  label={booking.status.replace('_', ' ')}
                />
                <Text>{booking.status.replace('_', ' ')}</Text>
              </HStack>
            </HStack>
          </VStack>
        </LayoutHeader>
      }
      content={
        <LayoutContent role="main" padding={4} label="Session detail">
          <VStack gap={6}>
            <Section variant="muted">
              <HStack gap={3} vAlign="center" wrap="wrap">
                <StackItem size="fill">
                  <VStack gap={1}>
                    <Text weight="medium">
                      <UserTime value={booking.startsAt} variant="dateLong" />
                    </Text>
                    <Text color="secondary">
                      <UserTimeRange start={booking.startsAt} end={booking.endsAt} showZone />
                    </Text>
                  </VStack>
                </StackItem>
                {booking.joinUrl ? (
                  <Button
                    label="Join session"
                    variant="primary"
                    href={booking.joinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                ) : null}
              </HStack>
            </Section>

            <Section>
              <VStack gap={4}>
                <Heading level={2}>Client</Heading>
                <Grid columns={{ minWidth: 220, max: 2 }} gap={4}>
                  <VStack gap={1}>
                    <Text type="supporting" color="secondary">
                      Email
                    </Text>
                    <Text>{booking.clientEmail}</Text>
                  </VStack>
                  {booking.clientPhone ? (
                    <VStack gap={1}>
                      <Text type="supporting" color="secondary">
                        WhatsApp
                      </Text>
                      <Text>{booking.clientPhone}</Text>
                    </VStack>
                  ) : null}
                  {booking.clientDob ? (
                    <VStack gap={1}>
                      <Text type="supporting" color="secondary">
                        Date of birth
                      </Text>
                      <Text>{booking.clientDob}</Text>
                    </VStack>
                  ) : null}
                  <VStack gap={1}>
                    <Text type="supporting" color="secondary">
                      Reference
                    </Text>
                    <Text type="code">{booking.referenceCode}</Text>
                  </VStack>
                  <VStack gap={1}>
                    <Text type="supporting" color="secondary">
                      Booked
                    </Text>
                    <Text>
                      <UserTime value={booking.createdAt} variant="datetime" showZone />
                    </Text>
                  </VStack>
                  <VStack gap={1}>
                    <Text type="supporting" color="secondary">
                      Client timezone
                    </Text>
                    <Text>{booking.timezoneCity}</Text>
                  </VStack>
                </Grid>
              </VStack>
            </Section>

            {booking.notes ? (
              <Section>
                <VStack gap={2}>
                  <Heading level={2}>Client notes</Heading>
                  <Text>{booking.notes}</Text>
                </VStack>
              </Section>
            ) : null}

            {booking.teacherNotes ? (
              <Section>
                <VStack gap={2}>
                  <Heading level={2}>My notes</Heading>
                  <Text>{booking.teacherNotes}</Text>
                </VStack>
              </Section>
            ) : null}
          </VStack>
        </LayoutContent>
      }
    />
  );
}
