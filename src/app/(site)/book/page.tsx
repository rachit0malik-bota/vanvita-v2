import type { Metadata } from 'next';
import { BookView } from '../../../views/BookView';

export const metadata: Metadata = {
  title: 'Book a Free Intro Session',
  description:
    'Book a free intro, one-to-one consultation, or HerWAY session with VANVITA. Times are shown in your local timezone.',
  alternates: { canonical: '/book' },
};

export default function Page() {
  return <BookView />;
}
