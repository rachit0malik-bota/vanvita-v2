import type { Metadata } from 'next';
import { AdminView } from '../../../views/AdminView';

export const metadata: Metadata = {
  title: 'Studio Admin',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminView />;
}
