import type { Metadata } from 'next';
import { LoginForm } from '../../../components/portal/LoginForm';
import { AuthFrame } from '../../../components/portal/AuthFrame';
import { PortalProviders } from '../../../components/portal/PortalProviders';

export const metadata: Metadata = { title: 'Sign In' };

export default function PortalLoginPage() {
  return (
    <PortalProviders>
      <AuthFrame title="Teacher Portal">
        <LoginForm />
      </AuthFrame>
    </PortalProviders>
  );
}
