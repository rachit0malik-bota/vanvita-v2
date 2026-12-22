import type { Metadata } from 'next';
import { HerWayView } from '../../../views/HerWayView';

export const metadata: Metadata = {
  title: 'HerWAY Postpartum Wellbeing Pilot',
  description:
    'A small, supervised postpartum wellbeing pilot with gentle breathwork, grounding and unhurried movement, designed around new-mother rhythms.',
  alternates: { canonical: '/herway' },
};

export default function Page() {
  return <HerWayView />;
}
