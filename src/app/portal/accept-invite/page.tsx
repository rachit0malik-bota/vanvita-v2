import type { Metadata } from 'next';
import { AcceptInviteForm } from '../../../components/portal/AcceptInviteForm';
import { AuthFrame } from '../../../components/portal/AuthFrame';
import { PortalProviders } from '../../../components/portal/PortalProviders';

export const metadata: Metadata = { title: 'Set Your Password' };

export default function AcceptInvitePage() {
  return (
    <PortalProviders>
      <AuthFrame
        title="Welcome to the portal"
        description="Set a password to activate your account."
      >
        <AcceptInviteForm />
      </AuthFrame>
    </PortalProviders>
  );
}
