import type { Metadata } from 'next';
import { BusinessView } from '../../../views/BusinessView';

export const metadata: Metadata = {
  title: 'For Business — Burnout Prevention & India Retreats',
  description:
    'Corporate burnout-prevention pilots, workshops and licensed India retreats, with an interactive programme estimator.',
  alternates: { canonical: '/business' },
};

export default function Page() {
  return <BusinessView />;
}
