import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { template: '%s | VANVITA Portal', default: 'VANVITA Portal' },
  robots: { index: false, follow: false },
};

export default function PortalRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
