import type { Metadata } from 'next';
import { JournalView } from '../../../views/JournalView';

export const metadata: Metadata = {
  title: 'Journal',
  description:
    'Practical essays on breathwork, posture recovery, postpartum care and sustainable daily habits from the VANVITA teachers.',
  alternates: { canonical: '/journal' },
};

export default function JournalPage() {
  return <JournalView />;
}
