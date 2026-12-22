import type { Metadata } from 'next';
import { ScheduleView } from '../../../views/ScheduleView';

export const metadata: Metadata = {
  title: 'Live Class Schedule',
  description:
    'Weekly live yoga, meditation and breathwork classes with automatic Europe and USA time-zone conversion.',
  alternates: { canonical: '/schedule' },
};

export default function Page() {
  return <ScheduleView />;
}
