import type { Metadata, Viewport } from 'next';
import {
  Instrument_Sans,
  JetBrains_Mono,
  Julius_Sans_One,
  Marcellus,
  Reenie_Beanie,
} from 'next/font/google';
import { LegacyHashRedirect } from '../components/LegacyHashRedirect';
import { BookingProvider } from '../context/BookingContext';
import { VanvitaCmsProvider } from '../context/VanvitaCmsContext';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from '../lib/site';
import './globals.css';

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-instrument-sans',
});

const juliusSansOne = Julius_Sans_One({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-julius-sans-one',
});

const marcellus = Marcellus({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-marcellus',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-jetbrains-mono',
});

const reenieBeanie = Reenie_Beanie({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-reenie-beanie',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  icons: {
    icon: '/vanvita-emblem.png?v=2',
    apple: '/vanvita-emblem.png?v=2',
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description:
      'Expert-led wellness for individuals, companies, and new mothers—delivered live online and through partner retreats.',
    images: [{ url: '/images/hero_vanvita_sanctuary_1795174087111.jpg' }],
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export const viewport: Viewport = {
  themeColor: '#F2EAE5',
};

const fontVariables = [
  instrumentSans.variable,
  juliusSansOne.variable,
  marcellus.variable,
  jetbrainsMono.variable,
  reenieBeanie.variable,
].join(' ');

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`scroll-smooth ${fontVariables}`}>
      <body className="bg-[#F2EAE5] text-[#3B2314] antialiased selection:bg-[#E8508A]/25 selection:text-[#3B2314]">
        <VanvitaCmsProvider>
          <BookingProvider>
            <LegacyHashRedirect />
            {children}
          </BookingProvider>
        </VanvitaCmsProvider>
      </body>
    </html>
  );
}
