import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ResetPasswordForm } from '../../../components/portal/ResetPasswordForm';
import { AuthFrame } from '../../../components/portal/AuthFrame';
import { PortalProviders } from '../../../components/portal/PortalProviders';
import { Spinner } from '@astryxdesign/core/Spinner';
import { Center } from '@astryxdesign/core/Center';

export const metadata: Metadata = { title: 'Set New Password' };

export default function ResetPasswordPage() {
  return (
    <PortalProviders>
      <AuthFrame title="Set a new password">
        <Suspense
          fallback={
            <Center padding={4}>
              <Spinner label="Loading reset form…" />
            </Center>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </AuthFrame>
    </PortalProviders>
  );
}
