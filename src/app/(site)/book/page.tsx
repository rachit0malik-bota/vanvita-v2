import type { Metadata } from 'next';
import { BookView } from '../../../views/BookView';

export const metadata: Metadata = {
  title: 'Book a Free Intro Session',
  description:
    'Book a free intro, one-to-one consultation, HerWAY pilot place or corporate briefing with VANVITA — time-zone aware for Europe and the USA.',
  alternates: { canonical: '/book' },
};

export default function Page() {
  return <BookView />;
}
