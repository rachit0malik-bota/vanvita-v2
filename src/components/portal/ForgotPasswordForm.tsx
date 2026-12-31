'use client';

import { useState } from 'react';
import { VStack } from '@astryxdesign/core/Layout';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Button } from '@astryxdesign/core/Button';
import { Link } from '@astryxdesign/core/Link';
import { Banner } from '@astryxdesign/core/Banner';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message ?? 'Could not send reset email.');
        return;
      }

      setSent(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <VStack gap={4} hAlign="center">
        <Banner
          status="success"
          title="Check your email"
          description={`We've sent a password reset link to ${email}.`}
          collapsible={false}
        />
        <Link href="/portal/login">Back to sign in</Link>
      </VStack>
    );
  }

  return (
    <VStack as="form" gap={4} onSubmit={handleSubmit}>
      {error ? (
        <Banner status="error" title="Could not send reset email" description={error} collapsible={false} />
      ) : null}

      <TextInput
        label="Email address"
        type="email"
        htmlName="email"
        autoComplete="email"
        isRequired
        value={email}
        onChange={setEmail}
        placeholder="your@email.com"
        width="100%"
      />

      <Button
        label={loading ? 'Sending…' : 'Send reset link'}
        type="submit"
        variant="primary"
        size="lg"
        width="100%"
        isLoading={loading}
      />

      <VStack hAlign="center">
        <Link href="/portal/login" type="supporting">
          Back to sign in
        </Link>
      </VStack>
    </VStack>
  );
}
