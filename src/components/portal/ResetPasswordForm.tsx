'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { VStack } from '@astryxdesign/core/Layout';
import { Button } from '@astryxdesign/core/Button';
import { Banner } from '@astryxdesign/core/Banner';
import { PasswordInput } from './PasswordInput';

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message ?? 'Could not update password. The link may have expired.');
        return;
      }

      router.push('/portal/login?reset=true');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <Banner
        status="error"
        title="Invalid or expired reset link"
        description="Please request a new one."
        collapsible={false}
      />
    );
  }

  return (
    <VStack as="form" gap={4} onSubmit={handleSubmit}>
      {error ? (
        <Banner status="error" title="Could not update password" description={error} collapsible={false} />
      ) : null}

      <PasswordInput
        label="New password"
        htmlName="password"
        autoComplete="new-password"
        isRequired
        value={password}
        onChange={setPassword}
        placeholder="Min. 8 characters"
      />

      <PasswordInput
        label="Confirm password"
        htmlName="confirm"
        autoComplete="new-password"
        isRequired
        value={confirm}
        onChange={setConfirm}
        placeholder="Repeat password"
      />

      <Button
        label={loading ? 'Updating…' : 'Set new password'}
        type="submit"
        variant="primary"
        size="lg"
        width="100%"
        isLoading={loading}
      />
    </VStack>
  );
}
