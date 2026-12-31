# VANVITA Wellbeing

**Wellbeing, made personal.**

VANVITA Wellbeing is a calm, multi-page **Next.js (App Router) + React + TypeScript** web application for an expert-led wellbeing practice serving individuals, corporate teams, and new mothers across **Europe and the USA** live online, and in person through **licensed retreat partners in India**.

> See [`WEBSITE_GUIDE.md`](./WEBSITE_GUIDE.md) for a full walkthrough of every page, the data model and known issues.

All site copy follows **wellbeing-only language** (practical everyday rhythm, mindful movement, breathwork, restorative habits — no medical claims).

---

## Routes

Real URL routes (the old `#hash` URLs still work: `<LegacyHashRedirect />` forwards `/#schedule` → `/schedule`, etc.).

| URL | Page |
|---|---|
| `/` | Home — scroll-scrubbed hero, 5-step yoga & specialist finder, 13 styles directory, testimonials, FAQ |
| `/online-wellness` | Programmes overview, practice library, finder |
| `/herway` | Supervised postpartum wellbeing pilot |
| `/experts` | Teachers and 1-on-1 coaching disciplines |
| `/schedule` | Weekly live timetable with Europe/USA time-zone conversion + booking form |
| `/business` | Corporate burnout & India retreats, programme estimator |
| `/journal` | Journal index |
| `/journal/[slug]` | Individual article |
| `/about` | Mission, gallery, key metrics, testimonials |
| `/book` | Booking concierge (free intro, consultation, HerWAY, business) |
| `/admin` | Studio Admin CMS (passcode, `noindex`) |
| `/sitemap.xml`, `/robots.txt` | Generated |

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`), tokens in `src/app/globals.css`
- **Fonts**: `next/font/google` — Instrument Sans, Julius Sans One, Marcellus, JetBrains Mono, Reenie Beanie
- **Animation**: Motion (`motion/react`)
- **Icons**: `lucide-react`
- **State**: React context (`VanvitaCmsContext`, `BookingContext`), persisted in `localStorage` for now

**Requires Node.js ≥ 22.12** (or ≥ 20.19). `.nvmrc` pins Node 22.

---

## Project Structure

```text
├── next.config.ts · proxy.ts · postcss.config.mjs · tsconfig.json
├── public/
│   ├── assets/aistudio/        # photography + MP4 loops (hero fly-in, reels)
│   ├── images/                 # retreat / library / brand images (was src/assets/images)
│   ├── videos/                 # sanctuary film
│   └── vanvita-*.png           # logos & favicon
└── src/
    ├── app/
    │   ├── layout.tsx          # fonts, metadata, providers, legacy-hash redirect
    │   ├── globals.css         # Tailwind v4 theme tokens & motion rules
    │   ├── not-found.tsx · sitemap.ts · robots.ts
    │   ├── (site)/             # public pages sharing the nav/footer shell
    │   │   ├── layout.tsx      # <SiteShell>: Navbar, Footer, bookings drawer
    │   │   ├── template.tsx    # per-page enter animation
    │   │   └── page.tsx, online-wellness/, herway/, experts/, schedule/,
    │   │       business/, journal/ (+ [slug]/), about/, book/, admin/
    │   ├── portal/             # teacher & admin UI (app.* host or /portal/* locally)
    │   └── api/                # bookings, slots, auth, availability, admin CMS APIs
    ├── views/                  # client "page bodies" composed from components
    ├── components/             # all UI sections (client components)
    ├── context/
    │   ├── VanvitaCmsContext.tsx   # editable content (teachers, posts, copy…)
    │   └── BookingContext.tsx      # concierge draft, saved inquiries, "Book…" handlers
    ├── lib/routes.ts · lib/site.ts # route map, legacy hashes, site constants
    ├── data/vanvitaData.ts     # default content & matching logic
    └── types/vanvita.ts
```

**How a page is built:** `app/(site)/<route>/page.tsx` is a server component that exports SEO `metadata` and renders a client view from `src/views/`. Views get all navigation and "Book…" actions from `useBooking()`, which navigates with the Next router (`/book` with a pre-filled draft).

---

## Local Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint       # tsc --noEmit
npm run build      # production build
npm run start      # serve the production build
```

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` for production (canonical URLs, sitemap, Open Graph).

---

## Scroll-Scrubbed Hero Video (optional re-encode)

If you replace the hero fly-in video, re-encode it with all-intra keyframes so scroll-scrubbing stays smooth:

```bash
ffmpeg -y -i public/assets/aistudio/<your-hero-video>.mp4 -vframes 1 -q:v 2 public/assets/aistudio/hero_flyin_first_frame.jpg

ffmpeg -y -i public/assets/aistudio/<your-hero-video>.mp4 \
  -an -c:v libx264 -preset fast -crf 24 -g 1 -keyint_min 1 \
  -movflags +faststart -pix_fmt yuv420p -vf "scale=1280:-2" \
  public/assets/aistudio/hero_flyin_scrub.mp4
```
