/**
 * Email service using Resend.
 * All functions are server-only.
 */

import { Resend } from 'resend';
import { formatUserTime } from '../../lib/userTime';

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn('[email] RESEND_API_KEY not set – emails will not be sent');
    return null;
  }
  return new Resend(key);
}

const FROM = process.env.EMAIL_FROM ?? 'VANVITA Wellbeing <hello@vanvitawellbeing.com>';
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

// ---------------------------------------------------------------------------
// ICS calendar attachment builder
// ---------------------------------------------------------------------------
function buildIcs(params: {
  uid: string;
  summary: string;
  description: string;
  dtstart: Date;
  dtend: Date;
  organizer: string;
  attendee: string;
  location?: string;
}): string {
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, '').replace('.000Z', 'Z');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//VANVITA Wellbeing//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${params.uid}@vanvitawellbeing.com`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(params.dtstart)}`,
    `DTEND:${fmt(params.dtend)}`,
    `SUMMARY:${params.summary}`,
    `DESCRIPTION:${params.description.replace(/\n/g, '\\n')}`,
    `ORGANIZER;CN=VANVITA Wellbeing:mailto:${params.organizer}`,
    `ATTENDEE;CN=Guest:mailto:${params.attendee}`,
    params.location ? `LOCATION:${params.location}` : '',
    'STATUS:CONFIRMED',
    'SEQUENCE:0',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\r\n');
}

// ---------------------------------------------------------------------------
// Booking confirmation to visitor
// ---------------------------------------------------------------------------
export async function sendBookingConfirmationToClient(params: {
  referenceCode: string;
  clientName: string;
  clientEmail: string;
  teacherName: string;
  sessionLabel: string;
  startsAt: Date;
  endsAt: Date;
  timezoneIana: string;
  timezoneCity: string;
  joinUrl: string | null;
  manageToken: string;
}) {
  const resend = getResend();
  if (!resend) return;

  const manageUrl = `${SITE_URL}/book/manage?ref=${params.referenceCode}&token=${params.manageToken}`;
  const localStart = formatUserTime(params.startsAt, {
    variant: 'datetimeWeekday',
    timeZone: params.timezoneIana,
    showZone: true,
  });

  const ics = buildIcs({
    uid: params.referenceCode,
    summary: `VANVITA – ${params.sessionLabel}`,
    description: `Your session with ${params.teacherName}.\n\nManage: ${manageUrl}`,
    dtstart: params.startsAt,
    dtend: params.endsAt,
    organizer: 'hello@vanvitawellbeing.com',
    attendee: params.clientEmail,
    location: params.joinUrl ?? 'Online – link shared by teacher',
  });

  await resend.emails.send({
    from: FROM,
    to: params.clientEmail,
    subject: `Booking confirmed – ${params.sessionLabel} (${params.referenceCode})`,
    html: bookingConfirmationHtml({ ...params, localStart, manageUrl }),
    attachments: [
      {
        filename: 'booking.ics',
        content: Buffer.from(ics).toString('base64'),
      },
    ],
  });
}

// ---------------------------------------------------------------------------
// Booking notification to teacher
// ---------------------------------------------------------------------------
export async function sendBookingNotificationToTeacher(params: {
  referenceCode: string;
  teacherEmail: string;
  teacherName: string;
  clientName: string;
  clientEmail: string;
  sessionLabel: string;
  startsAt: Date;
  timezoneIana: string;
  notes: string;
}) {
  const resend = getResend();
  if (!resend) return;

  const localStart = formatUserTime(params.startsAt, {
    variant: 'datetimeWeekday',
    timeZone: params.timezoneIana,
    showZone: true,
  });

  await resend.emails.send({
    from: FROM,
    to: params.teacherEmail,
    subject: `New session – ${params.clientName} (${params.referenceCode})`,
    html: teacherNotificationHtml({ ...params, localStart }),
  });
}

// ---------------------------------------------------------------------------
// Session reminder (24h and 1h before)
// ---------------------------------------------------------------------------
export async function sendSessionReminder(params: {
  referenceCode: string;
  clientName: string;
  clientEmail: string;
  teacherName: string;
  sessionLabel: string;
  startsAt: Date;
  timezoneIana: string;
  joinUrl: string | null;
  hoursUntil: 24 | 1;
}) {
  const resend = getResend();
  if (!resend) return;

  await resend.emails.send({
    from: FROM,
    to: params.clientEmail,
    subject: `${params.hoursUntil === 1 ? 'Starting soon' : 'Tomorrow'} – ${params.sessionLabel} (${params.referenceCode})`,
    html: reminderHtml(params),
  });
}

// ---------------------------------------------------------------------------
// Teacher invite (generateLink creates the Auth user; Resend delivers the mail)
// ---------------------------------------------------------------------------
export async function sendTeacherInviteEmail(params: {
  email: string;
  fullName: string;
  inviteUrl: string;
}) {
  const resend = getResend();
  if (!resend) {
    throw new Error('Invite email could not be sent because RESEND_API_KEY is not set.');
  }

  const { error } = await resend.emails.send({
    from: FROM,
    to: params.email,
    subject: 'You\'ve been invited to VANVITA Wellbeing',
    html: teacherInviteHtml(params),
  });

  if (error) {
    throw new Error(`Invite email could not be sent: ${error.message}`);
  }
}

// ---------------------------------------------------------------------------
// HTML templates (intentionally simple – upgrade to React Email later)
// ---------------------------------------------------------------------------

function bookingConfirmationHtml(p: {
  referenceCode: string;
  clientName: string;
  teacherName: string;
  sessionLabel: string;
  localStart: string;
  timezoneCity: string;
  joinUrl: string | null;
  manageUrl: string;
}) {
  return `<!DOCTYPE html>
<html><body style="font-family:sans-serif;color:#3B2314;padding:32px;max-width:560px">
  <h1 style="color:#752D43;font-size:24px">Your session is confirmed</h1>
  <p>Hi ${p.clientName},</p>
  <p>Your <strong>${p.sessionLabel}</strong> with <strong>${p.teacherName}</strong> is confirmed.</p>
  <table style="margin:24px 0;border-collapse:collapse;width:100%">
    <tr><td style="padding:8px;font-weight:600;width:40%">Reference</td><td>${p.referenceCode}</td></tr>
    <tr><td style="padding:8px;font-weight:600">Date &amp; time</td><td>${p.localStart}</td></tr>
    <tr><td style="padding:8px;font-weight:600">Timezone</td><td>${p.timezoneCity}</td></tr>
    ${p.joinUrl ? `<tr><td style="padding:8px;font-weight:600">Join link</td><td><a href="${p.joinUrl}">${p.joinUrl}</a></td></tr>` : ''}
  </table>
  <p><a href="${p.manageUrl}" style="color:#752D43">Reschedule or cancel</a></p>
  <p style="color:#6E5343;font-size:13px;margin-top:32px">VANVITA Wellbeing · hello@vanvitawellbeing.com</p>
</body></html>`;
}

function teacherNotificationHtml(p: {
  referenceCode: string;
  teacherName: string;
  clientName: string;
  clientEmail: string;
  sessionLabel: string;
  localStart: string;
  notes: string;
}) {
  return `<!DOCTYPE html>
<html><body style="font-family:sans-serif;color:#3B2314;padding:32px;max-width:560px">
  <h1 style="color:#752D43;font-size:24px">New session booked</h1>
  <p>Hi ${p.teacherName},</p>
  <p>A new session has been booked with you.</p>
  <table style="margin:24px 0;border-collapse:collapse;width:100%">
    <tr><td style="padding:8px;font-weight:600;width:40%">Reference</td><td>${p.referenceCode}</td></tr>
    <tr><td style="padding:8px;font-weight:600">Client</td><td>${p.clientName} (${p.clientEmail})</td></tr>
    <tr><td style="padding:8px;font-weight:600">Session</td><td>${p.sessionLabel}</td></tr>
    <tr><td style="padding:8px;font-weight:600">Date &amp; time</td><td>${p.localStart}</td></tr>
    ${p.notes ? `<tr><td style="padding:8px;font-weight:600">Notes</td><td>${p.notes}</td></tr>` : ''}
  </table>
  <p style="color:#6E5343;font-size:13px;margin-top:32px">VANVITA Wellbeing · hello@vanvitawellbeing.com</p>
</body></html>`;
}

function reminderHtml(p: {
  referenceCode: string;
  clientName: string;
  teacherName: string;
  sessionLabel: string;
  startsAt: Date;
  timezoneIana: string;
  joinUrl: string | null;
  hoursUntil: 24 | 1;
}) {
  const localStart = formatUserTime(p.startsAt, {
    variant: 'datetimeWeekday',
    timeZone: p.timezoneIana,
    showZone: true,
  });

  return `<!DOCTYPE html>
<html><body style="font-family:sans-serif;color:#3B2314;padding:32px;max-width:560px">
  <h1 style="color:#752D43;font-size:24px">${p.hoursUntil === 1 ? 'Your session starts in 1 hour' : 'Your session is tomorrow'}</h1>
  <p>Hi ${p.clientName},</p>
  <p>Just a reminder: your <strong>${p.sessionLabel}</strong> with <strong>${p.teacherName}</strong> is ${p.hoursUntil === 1 ? 'starting soon' : 'tomorrow'}.</p>
  <p><strong>${localStart}</strong></p>
  ${p.joinUrl ? `<p><a href="${p.joinUrl}" style="display:inline-block;padding:12px 24px;background:#752D43;color:#FAF6F3;text-decoration:none;border-radius:50px">Join session</a></p>` : ''}
  <p style="color:#6E5343;font-size:13px;margin-top:32px">VANVITA Wellbeing · hello@vanvitawellbeing.com</p>
</body></html>`;
}

function teacherInviteHtml(p: { email: string; fullName: string; inviteUrl: string }) {
  return `<!DOCTYPE html>
<html><body style="font-family:sans-serif;color:#3B2314;padding:32px;max-width:560px">
  <h1 style="color:#752D43;font-size:24px">Welcome to VANVITA Wellbeing</h1>
  <p>Hi ${p.fullName},</p>
  <p>You've been invited to join the VANVITA Wellbeing teacher portal.</p>
  <p>Click the button below to set your password and activate your account. This link expires in 24 hours.</p>
  <p style="margin:32px 0">
    <a href="${p.inviteUrl}"
       style="display:inline-block;padding:14px 28px;background:#752D43;color:#FAF6F3;text-decoration:none;border-radius:50px;font-weight:600">
      Activate account
    </a>
  </p>
  <p style="color:#6E5343;font-size:13px">If you weren't expecting this email, you can safely ignore it.</p>
  <p style="color:#6E5343;font-size:13px;margin-top:32px">VANVITA Wellbeing · hello@vanvitawellbeing.com</p>
</body></html>`;
}
