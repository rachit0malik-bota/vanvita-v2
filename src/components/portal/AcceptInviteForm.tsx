'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { VStack } from '@astryxdesign/core/Layout';
import { Button } from '@astryxdesign/core/Button';
import { PasswordInput } from './PasswordInput';
import { Link } from '@astryxdesign/core/Link';
import { Banner } from '@astryxdesign/core/Banner';
import { Text } from '@astryxdesign/core/Text';
import { Spinner } from '@astryxdesign/core/Spinner';

type Step = 'loading' | 'set-password' | 'success' | 'error';

type ErrorKind =
  | 'otp_expired'    // Supabase OTP token is expired
  | 'access_denied'  // Generic access denied (bad / already-used link)
  | 'session_failed' // Could not exchange tokens for a session
  | 'locked'         // Too many failed password attempts
  | 'unknown';

const MAX_RETRIES = 3;

/** Human-readable messages per error kind */
const ERROR_MESSAGES: Record<ErrorKind, { title: string; body: string }> = {
  otp_expired: {
    title: 'Link expired or already used',
    body: 'Invite links are single-use and expire after 24 hours. Ask your admin to click "Resend invite" next to your name in the Teachers list.',
  },
  access_denied: {
    title: 'Link invalid or already used',
    body: 'This invite link has already been used or is no longer valid. Ask your admin to click "Resend invite" in the Teachers list.',
  },
  session_failed: {
    title: 'Could not verify link',
    body: 'We couldn\'t validate your invite link. It may have expired. Please request a new invite.',
  },
  locked: {
    title: 'Too many attempts',
    body: `You've made ${MAX_RETRIES} failed attempts. For security, this invite session has been cancelled. Please request a new invite.`,
  },
  unknown: {
    title: 'Something went wrong',
    body: 'An unexpected error occurred. Please try again or contact your admin.',
  },
};

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
}

/** Clear all stored invite tokens (called on success OR lockout) */
function clearInviteTokens() {
  sessionStorage.removeItem('_inv_at');
  sessionStorage.removeItem('_inv_rt');
  sessionStorage.removeItem('_inv_retries');
}

function getRetries(): number {
  return parseInt(sessionStorage.getItem('_inv_retries') ?? '0', 10);
}
function incrementRetries(): number {
  const next = getRetries() + 1;
  sessionStorage.setItem('_inv_retries', String(next));
  return next;
}

export function AcceptInviteForm() {
  const [step, setStep] = useState<Step>('loading');
  const [errorKind, setErrorKind] = useState<ErrorKind>('unknown');
  const [fieldError, setFieldError] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [inviteType, setInviteType] = useState<'invite' | 'recovery'>('invite');
  const [retriesLeft, setRetriesLeft] = useState(MAX_RETRIES);

  // ── On mount: parse hash ──────────────────────────────────────────────────
  useEffect(() => {
    const rawHash = window.location.hash.replace(/^#/, '');

    // ── Case 1: No hash at all (expired/used token — Supabase redirects clean)
    //           OR Supabase sent an error hash like #error=access_denied&error_code=otp_expired
    if (!rawHash || rawHash.includes('error=')) {
      const params = new URLSearchParams(rawHash);
      const code = params.get('error_code') ?? params.get('error') ?? 'unknown';
      const kind: ErrorKind =
        code === 'otp_expired'    ? 'otp_expired' :
        code === 'access_denied'  ? 'access_denied' :
        // No hash = token was already used or silently expired
        !rawHash                  ? 'otp_expired' :
        'unknown';
      // Clear hash from URL bar
      window.history.replaceState(null, '', window.location.pathname);
      setErrorKind(kind);
      setStep('error');
      return;
    }

    // ── Case 2: success hash with access_token ───────────────────────────────
    if (!rawHash.includes('access_token=')) {
      setErrorKind('unknown');
      setStep('error');
      return;
    }

    const params = new URLSearchParams(rawHash);
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token') ?? '';
    const type = params.get('type');

    if (!accessToken) {
      setErrorKind('unknown');
      setStep('error');
      return;
    }

    if (type === 'recovery') setInviteType('recovery');

    // Exchange for a live session
    getSupabase()
      .auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
      .then(({ error: sessionError }) => {
        // Clear hash from URL bar immediately (tokens in URL = security risk)
        window.history.replaceState(null, '', window.location.pathname);

        if (sessionError) {
          console.error('[accept-invite] setSession:', sessionError);
          const kind: ErrorKind =
            sessionError.message?.toLowerCase().includes('expired') ? 'otp_expired' : 'session_failed';
          setErrorKind(kind);
          setStep('error');
          return;
        }

        // Store tokens for use at submit time, reset retry counter
        sessionStorage.setItem('_inv_at', accessToken);
        sessionStorage.setItem('_inv_rt', refreshToken);
        sessionStorage.setItem('_inv_retries', '0');
        setRetriesLeft(MAX_RETRIES);
        setStep('set-password');
      });
  }, []);

  // ── Form submit ───────────────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldError('');

    if (password.length < 8) {
      setFieldError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setFieldError('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      const accessToken = sessionStorage.getItem('_inv_at') ?? '';
      const refreshToken = sessionStorage.getItem('_inv_rt') ?? '';

      if (!accessToken) {
        setErrorKind('session_failed');
        clearInviteTokens();
        setStep('error');
        return;
      }

      const supabase = getSupabase();

      // Re-establish session (in case component has been open for a while)
      const { error: sessionError } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      if (sessionError) {
        const retries = incrementRetries();
        const left = MAX_RETRIES - retries;

        if (retries >= MAX_RETRIES) {
          clearInviteTokens();
          setErrorKind('locked');
          setStep('error');
          return;
        }

        setRetriesLeft(left);
        setFieldError(
          `Session expired — please try again. ${left} attempt${left === 1 ? '' : 's'} remaining.`,
        );
        return;
      }

      // Set the new password
      const { error: updateError } = await supabase.auth.updateUser({ password });

      if (updateError) {
        const retries = incrementRetries();
        const left = MAX_RETRIES - retries;

        if (retries >= MAX_RETRIES) {
          clearInviteTokens();
          setErrorKind('locked');
          setStep('error');
          return;
        }

        setRetriesLeft(left);
        setFieldError(
          `${updateError.message ?? 'Could not set password.'} ${left} attempt${left === 1 ? '' : 's'} remaining.`,
        );
        return;
      }

      // ── SUCCESS: mark invite accepted in DB, then wipe tokens ─────────────
      // Best-effort: don't block the success screen if this fails
      try {
        await fetch('/api/portal/mark-invite-accepted', {
          method: 'POST',
          headers: { Authorization: `Bearer ${accessToken}` },
        });
      } catch {
        // non-fatal
      }

      clearInviteTokens();
      setStep('success');
    } catch {
      setFieldError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  // ── Render: loading ───────────────────────────────────────────────────────
  if (step === 'loading') {
    return (
      <VStack gap={3} hAlign="center" padding={4}>
        <Spinner size="lg" label="Verifying your invite link…" />
      </VStack>
    );
  }

  // ── Render: error ─────────────────────────────────────────────────────────
  if (step === 'error') {
    const msg = ERROR_MESSAGES[errorKind];
    return (
      <VStack gap={4} hAlign="center">
        <Banner status="error" title={msg.title} description={msg.body} collapsible={false} />
        <Link href="/portal/login">Back to sign in</Link>
      </VStack>
    );
  }

  // ── Render: success ───────────────────────────────────────────────────────
  if (step === 'success') {
    return (
      <VStack gap={4}>
        <Banner
          status="success"
          title={inviteType === 'invite' ? 'Account activated!' : 'Password updated!'}
          description={
            inviteType === 'invite'
              ? 'Your password has been set. Sign in to access the portal.'
              : 'Your password has been updated. Sign in with your new password.'
          }
          collapsible={false}
        />
        <Button
          label="Sign in"
          variant="primary"
          size="lg"
          width="100%"
          href="/portal/login"
        />
      </VStack>
    );
  }

  // ── Render: set-password form ─────────────────────────────────────────────
  return (
    <VStack as="form" gap={4} onSubmit={handleSubmit}>
      <Text color="secondary">
        {inviteType === 'invite'
          ? 'Choose a secure password for your VANVITA teacher account.'
          : 'Enter a new password for your account.'}
      </Text>

      {retriesLeft < MAX_RETRIES && (
        <Banner
          status="warning"
          title={`${retriesLeft} attempt${retriesLeft === 1 ? '' : 's'} remaining`}
          description="This session is cancelled after too many failed attempts."
          collapsible={false}
        />
      )}

      {fieldError ? (
        <Banner status="error" title="Could not set password" description={fieldError} collapsible={false} />
      ) : null}

      <PasswordInput
        label="New password"
        htmlName="inv-password"
        autoComplete="new-password"
        isRequired
        value={password}
        onChange={setPassword}
        placeholder="Min. 8 characters"
      />

      <PasswordInput
        label="Confirm password"
        htmlName="inv-confirm"
        autoComplete="new-password"
        isRequired
        value={confirm}
        onChange={setConfirm}
        placeholder="Repeat password"
      />

      <Button
        label={submitting ? 'Setting password…' : 'Set password & activate account'}
        type="submit"
        variant="primary"
        size="lg"
        width="100%"
        isLoading={submitting}
      />
    </VStack>
  );
}
