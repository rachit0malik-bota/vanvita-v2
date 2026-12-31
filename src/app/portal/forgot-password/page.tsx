import type { Metadata } from 'next';
import { ForgotPasswordForm } from '../../../components/portal/ForgotPasswordForm';
import { AuthFrame } from '../../../components/portal/AuthFrame';
import { PortalProviders } from '../../../components/portal/PortalProviders';

export const metadata: Metadata = { title: 'Reset Password' };

export default function ForgotPasswordPage() {
  return (
    <PortalProviders>
      <AuthFrame
        title="Reset your password"
        description="Enter your email and we'll send you a reset link."
      >
        <ForgotPasswordForm />
      </AuthFrame>
    </PortalProviders>
  );
}
