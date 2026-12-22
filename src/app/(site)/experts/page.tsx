import type { Metadata } from 'next';
import { ExpertsView } from '../../../views/ExpertsView';

export const metadata: Metadata = {
  title: 'Our Experts',
  description:
    'Meet the senior VANVITA teachers across Europe, the USA and India, and explore one-to-one wellbeing coaching.',
  alternates: { canonical: '/experts' },
};

export default function Page() {
  return <ExpertsView />;
}
