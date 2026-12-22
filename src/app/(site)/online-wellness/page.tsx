import type { Metadata } from 'next';
import { OnlineWellnessView } from '../../../views/OnlineWellnessView';

export const metadata: Metadata = {
  title: 'Online Wellness',
  description:
    'Live online yoga, meditation and breathwork, guided 7, 21 and 30-day programmes, and a searchable practice library — timed for Europe and the USA.',
  alternates: { canonical: '/online-wellness' },
};

export default function Page() {
  return <OnlineWellnessView />;
}
