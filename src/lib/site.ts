export const SITE_NAME = 'VANVITA Wellbeing';
export const SITE_TAGLINE = 'Wellbeing, made personal';
export const SITE_DESCRIPTION =
  'Expert-led online yoga, meditation, breathwork, one-to-one coaching, HerWAY postpartum wellbeing, and corporate burnout prevention timed for Europe and the USA.';

/** Set NEXT_PUBLIC_SITE_URL in production (e.g. https://vanvitawellbeing.com). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(
  /\/$/,
  ''
);
