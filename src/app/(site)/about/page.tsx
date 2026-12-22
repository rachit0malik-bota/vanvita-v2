import type { Metadata } from 'next';
import { AboutView } from '../../../views/AboutView';

export const metadata: Metadata = {
  title: 'About VANVITA',
  description:
    'Our mission, the ethos of our teachers, and the sanctuary behind VANVITA Wellbeing.',
  alternates: { canonical: '/about' },
};

export default function Page() {
  return <AboutView />;
}
