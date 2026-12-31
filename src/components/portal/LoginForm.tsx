'use client';

import { useState } from 'react';
import { VStack } from '@astryxdesign/core/Layout';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Button } from '@astryxdesign/core/Button';
import { Link } from '@astryxdesign/core/Link';
import { Banner } from '@astryxdesign/core/Banner';
import { PasswordInput } from './PasswordInput';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.message ?? 'Invalid email or password.');
        return;
      }

      window.location.href = '/portal/sessions';
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <VStack as="form" gap={4} onSubmit={handleSubmit}>
      {error ? (
        <Banner status="error" title="Sign in failed" description={error} collapsible={false} />
      ) : null}

      <TextInput
        label="Email"
        type="email"
        htmlName="email"
        autoComplete="email"
        isRequired
        value={email}
        onChange={setEmail}
        placeholder="your@email.com"
        width="100%"
      />

      <VStack gap={1}>
        <PasswordInput
          label="Password"
          htmlName="password"
          autoComplete="current-password"
          isRequired
          value={password}
          onChange={setPassword}
          placeholder="••••••••"
        />
        <VStack hAlign="end">
          <Link href="/portal/forgot-password" type="supporting">
            Forgot password?
          </Link>
        </VStack>
      </VStack>

      <Button
        label={loading ? 'Signing in…' : 'Sign in'}
        type="submit"
        variant="primary"
        size="lg"
        width="100%"
        isLoading={loading}
      />
    </VStack>
  );
}
