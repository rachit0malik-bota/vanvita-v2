# VANVITA Wellbeing — Complete Website Guide

*Originally reviewed on the Vite/hash-router version (git `b6ea055`). **Updated for the Next.js migration** (real URL routes, App Router). Sections 3, 8 and 9 reflect the new structure; page descriptions in Section 5 are unchanged in behaviour — only their URLs changed (see table below). Section 11 is the original review; items fixed by the migration are marked ✅.*

| Old | New URL |
|---|---|
| `#home` | `/` |
| `#online-wellness` | `/online-wellness` |
| `#herway` | `/herway` |
| `#experts` | `/experts` |
| `#schedule` | `/schedule` |
| `#business` | `/business` |
| `#blog` | `/journal`, `/journal/[slug]` |
| `#about` | `/about` |
| `#concierge` | `/book` |
| `#admin` | `/admin` |

Old hash links still work via `LegacyHashRedirect`. `App.tsx`, `main.tsx`, `index.html` and `vite.config.ts` no longer exist: routing is `src/app/`, state/handlers moved to `src/context/BookingContext.tsx`, and per-page bodies live in `src/views/`.

---

## 1. What the website is

VANVITA Wellbeing ("Wellbeing, made personal") is a **single-page marketing + lead-capture site** for an expert-led wellbeing practice. It offers:

| Audience | Offer |
|---|---|
| Individuals | Live online yoga, meditation, breathwork; 1:1 coaching; 7/21/30-day programmes; recorded practice library |
| New mothers | **HerWAY** — small supervised postpartum wellbeing pilot |
| Companies | Burnout-prevention pilots, workshops, and retreats in India via licensed partners |

**Markets:** Europe and USA (live online, time-zone aware); India (in-person retreats via partners).
**Tone rule:** wellbeing-only language, no medical claims (the finder shows a "non-medical guidance" note).
**Goal of every page:** funnel the visitor to the **Booking Concierge** (`#concierge`), which captures a free-intro / consultation / pilot / business inquiry.

There is **no backend**. Everything (content, inquiries, admin) lives in the browser's `localStorage`.

---

## 2. Tech stack

| Layer | Choice |
|---|---|
| UI | React 19 + TypeScript |
| Framework / build | Next.js 16 (App Router, Turbopack) |
| Styling | Tailwind CSS v4 (`@tailwindcss/postcss`), tokens in `src/app/globals.css` |
| Animation | `motion` (Framer Motion) — scroll-scrubbed hero, page transitions, reveals |
| Icons | `lucide-react` |
| Fonts | `next/font/google`: Instrument Sans, Julius Sans One, Marcellus, JetBrains Mono, Reenie Beanie |
| Removed in migration | `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `@google/genai`, `express`, `dotenv`, `tsx`, `autoprefixer` |

**Needs Node ≥ 22.12** (or ≥ 20.19) — Tailwind v4's PostCSS plugin needs `require(esm)` support. Scripts: `npm run dev` (port 3000), `build`, `start`, `lint` (= `tsc --noEmit`).

---

## 3. Architecture in one picture

```
src/app/layout.tsx                    fonts, metadata, providers
 └─ <VanvitaCmsProvider>              editable content store (localStorage)
     └─ <BookingProvider>             concierge draft, saved inquiries, all "Book…" handlers
         ├─ <LegacyHashRedirect />    /#schedule -> /schedule, etc.
         └─ app/(site)/layout.tsx -> <SiteShell>
             ├─ ScrollProgressBar · Navbar · Footer · InquiriesDrawer
             └─ <main> template.tsx (enter animation) -> page.tsx -> <XxxView/>
```

### 3.1 Routing (Next.js App Router)
- Real URLs: `/`, `/online-wellness`, `/herway`, `/experts`, `/schedule`, `/business`, `/journal`, `/journal/[slug]`, `/about`, `/book`, `/admin`. Central map in `src/lib/routes.ts` (`PAGE_PATHS`, `pagePath()`, `pageFromPathname()`).
- Each `page.tsx` is a server component that exports its own `metadata` (title, description, canonical) and renders a client view from `src/views/`.
- **Legacy hashes** (`#coaching`, `#library`, `#retreats`, `#journal`, `#studio` and all current ones) are translated on the client by `LegacyHashRedirect`, since hashes never reach the server.
- Unknown URLs show `app/not-found.tsx` (404). `sitemap.xml` and `robots.txt` are generated (`/admin` is excluded / `noindex`).
- Journal posts have real URLs from the `slug` field; the 4 seeded posts are pre-rendered (`generateStaticParams`), posts created in the admin resolve on the client.

### 3.2 State & data flow
| State | Where | Persisted as |
|---|---|---|
| Site content (specialists, yoga styles, programmes, FAQs, blog posts, site copy) | `VanvitaCmsContext` | `localStorage["vanvita_cms_store_v1"]` |
| Saved inquiries / bookings, drawer, concierge draft | `BookingContext` | `localStorage["vanvita_saved_inquiries_v1"]` (draft: memory only) |
| Admin unlocked flag | `StudioAdminPanel` | `sessionStorage["vanvita_studio_unlocked_v1"]` (cleared when the tab closes) |

Both contexts start from defaults and load `localStorage` after mount, so server and client HTML match (no hydration errors).

**Key pattern — the concierge draft.** Almost every "Book…" button calls an action from `useBooking()` (`bookFreeIntro`, `selectMaster`, `selectDiscipline`, `bookScheduleClass`, `bookFinderRecommendation`, `requestBusinessProposal`, `bookFromBlog`, …). Each builds a `ConciergeDraft` (inquiry type, expert, context label, prefilled notes) and does `router.push('/book')`, so the form arrives pre-filled with what the visitor was looking at. The booking form itself is loaded client-only (`next/dynamic`, `ssr: false`) because it reads the visitor's time zone and clock.

### 3.3 Static content
`src/data/vanvitaData.ts` (~1,900 lines) holds all default content: media registry, programmes, live schedule, HerWAY pillars, business programmes, practice guides, coaching disciplines, testimonials, teachers, retreat residencies, FAQs, time zones, 13 yoga styles, blog posts, site copy, and two **pure functions**: `computePracticeBlueprint()` and `computeYogaFinderRecommendation()`.

---

## 4. Global UI

- **Navbar** (`Navbar.tsx`) — floating burgundy glass pill. Links: Online Wellness · HerWAY · Our Experts · Schedule · Journal · About; plus **For Business** and **Free Intro** buttons. Collapses to a hamburger sheet below `lg`.
- **ScrollProgressBar** — thin reading-progress bar at top.
- **Footer** — tagline, "Explore" links (all pages), contact email + regions, "Book a Free Intro Session", and a **Studio Admin Panel** link. Tagline/email/regions/script come from CMS site content.
- **InquiriesDrawer** — slide-out list of saved bookings with reference code, **Reschedule** (re-opens concierge in edit mode) and **Cancel**. Open it from the concierge page or the hero badge on Home.
- **Page transitions** — `AnimatePresence mode="wait"`, 0.35s fade/slide per page.
- **Visual system** (`index.css`): ivory/blush canvas `#F2EAE5`, burgundy `#752D43` and rose accents, deep-brown ink `#3B2314`. Respects `prefers-reduced-motion`.

---

## 5. Page-by-page guide

### 5.1 Home — `#home`
Composition: **SanctuaryScrollStory → YogaSpecialistFinder → YogaStylesDirectory → TestimonialsSection → FAQ**

1. **SanctuaryScrollStory** — the cinematic hero. Pinned, scroll-scrubbed aerial fly-in video (`hero_flyin_scrub.mp4`), multi-beat text, headline from CMS (`heroHeadlineStart/Accent/End`, badge, subtitle, two CTAs). Ends in a panel of core pathways (Online Wellness, Guided Programmes, Corporate & India Retreats, HerWAY) and a 01–0x pathway list linking to Schedule / Online Wellness / Business / HerWAY. Shows a "saved inquiries" chip when active bookings exist.
2. **YogaSpecialistFinder** — "Auto Yoga Helper", a **5-step quiz**: body need → mental need → practice tempo → life rhythm → region/mode. Output (via `computeYogaFinderRecommendation`): primary + complementary yoga style, matched specialist with reason, programme title/cadence, physical & mental benefit, suggested route, and a "Book" button that preloads the concierge.
3. **YogaStylesDirectory** — 13 styles in 4 categories (Foundation & flow, Calm & recovery, Breath practices, Applied & special focus): Hatha, Vinyasa, Ashtanga, Iyengar, Yin, Restorative, Yoga Nidra, Meditation, Pranayama, Guided breathwork (4-4-6), Desk & chair, Prenatal/postpartum, Therapeutic. Each card has "best for", fits-programmes, and a "try with <teacher>" booking path.
4. **TestimonialsSection** — four client reflections (Managing Partner, Product Lead & New Mother, People & Culture Director, Creative Director); click-through to the related expert.
5. **InteractiveFaqAccordion** — FAQs from CMS.

### 5.2 Online Wellness — `#online-wellness`
**YogaServicesOverview → PracticeLibrary → YogaSpecialistFinder**
- **YogaServicesOverview** (in `HomeExperiences.tsx`): discipline showcase, programme cards (Morning Breath & Mobility Foundation, Steady Energy & Nervous System Calm, Posture/Breath/Stamina, Guided Personal Transformation Cohorts — from CMS), an interactive **4-4-6 breath preview**, and photo collage; links on to Schedule, HerWAY, Business.
- **PracticeLibrary**: filterable (category / duration bucket / teacher) guided studies — Nadi Shodhana, Somatic spinal wave, Thoracic restoration, Circadian decompression, Yoga nidra, 1-on-1 alignment. Opens a **breath-paced player modal** with timed cues (Inhale/Hold/Exhale/Settle) and "Book with <teacher>".

### 5.3 HerWAY — `#herway`
**HerWaySection → Testimonials → FAQ.** Four pillars (Small Supervised Pilot; Gentle Breath & Grounding; Unhurried Movement & Posture; Europe & USA friendly rhythm), ambient herbal-steam video, and a **Join Pilot** CTA that opens the concierge with inquiry type `herway-pilot`.

### 5.4 Our Experts — `#experts`
**CoachingSection → YogaSpecialistFinder.** Four coaching disciplines (Live group sessions; 1:1 coaching; structured programmes & challenges; recorded library/free intro/memberships) plus the faculty:

| Teacher | Role | Base |
|---|---|---|
| Ananya Deshmukh | Lead Instructor · Mindful Yoga & Alignment | London |
| Kenji Takahashi | Senior Guide · Breathwork & Meditation | Zurich |
| Clara Lindqvist | Lead Specialist · HerWAY & Restorative | Stockholm & Zurich |
| Mateo Valdes | Programme Lead · Corporate Wellbeing & Challenges | New York |

Selecting a discipline or teacher opens the concierge as a `consultation`.

### 5.5 Schedule — `#schedule`
**ScheduleSection → ConsultationConcierge.** 10 recurring weekly live classes stored in **UTC**, converted client-side (`Intl`) to a viewer-chosen city (London, Zurich/Berlin, New York, Chicago, LA, Bengaluru, plus the browser's own zone). Filter by modality (Yoga / Meditation / Breathwork / HerWAY Pilot). "Book" prefills the concierge with class + teacher.

### 5.6 For Business — `#business`
**BusinessSection → Testimonials → FAQ.** Three programmes: *Burnout-prevention programme* (paid pilot from $4,800), *Workshops and seminars* (from $2,200/workshop), *Retreats in India* (custom quote). Includes an interactive **Corporate Programme Estimator**:

`estimate = baseCost(contract) × teamSizeMultiplier × addOnFactor`

| Input | Options |
|---|---|
| Team size | 10–30 (×1) · 31–100 (×1.45) · 100+ (×2.1) |
| Contract | Pilot 6–8 wks ($4,800) · Quarterly ($3,900/mo) · Annual + workshops ($3,400/mo) |
| Add-on | Live online (×1) · + seminars (×1.2) · + India retreat (×1.55) |

"Request proposal" → concierge as `business-program` with the estimate summary in the notes.

### 5.7 Journal — `#blog`
**BlogSection.** CMS-driven articles in 5 categories (Breathwork, Mind & Nervous System, Posture & Mobility, HerWAY Motherhood, Retreats & Philosophy). Featured post, category filter, reading view, author card, and "Book a Free Intro with <author>". Only `published: true` posts appear. Four seed posts.

### 5.8 About — `#about`
**AboutSection → KeyMetricsSection → Testimonials → FAQ.** Mission/ethos pillars and sanctuary photo gallery. KeyMetrics shows animated counters (1,480+ live memberships, 6,240+ coaching sessions, 38 corporate pilots, 420+ retreat participants), a multi-chapter Sanctuary Film player, and a 3-column vertical reel strip.
> The metrics are hard-coded marketing numbers — confirm they are real before launch.

### 5.9 Book Free Intro / Contact — `#concierge`
**Testimonials → ConsultationConcierge → FAQ.** The conversion engine:
1. Choose **inquiry type**: free intro · consultation · HerWAY pilot · business programme · retreat hold.
2. Choose related item (discipline / teacher / business programme / retreat + suite).
3. Pick **time zone** (auto-detects browser) → **date** (next 7 days) → **slot** (UTC hours 07–21, shown in local time; live clock).
4. Name, email, notes (prefilled from the draft).
5. Submit → confirmation with reference code `VV-####`; saved to `localStorage`. **Nothing is sent anywhere.**
Reschedule mode replaces an existing inquiry; cancel just flips `status` to `cancelled`.

### 5.10 Studio Admin — `#admin` (footer link only)
A browser-side **CMS**, behind a passcode. Tabs:
- **Specialists** — add/edit/delete, image upload (auto-compressed to a JPEG data URL, max 960px).
- **Journal / Blog** — posts with cover, category, featured/published flags.
- **Yoga Styles**, **Programmes & FAQs**.
- **Website Copy & Backup** — hero/finder/directory/footer text, contact email/regions, passcode, **JSON export/import**, **reset to defaults**.

Changes apply live across the site but are stored **only in that browser** — export JSON to keep them.

---

## 6. Data model cheat-sheet (`src/types/vanvita.ts`)

`MasterTeacher` · `YogaStyleOffer` · `OnlineProgramme` · `FaqItem` · `BlogPost` · `SiteContentConfig` → together = `VanvitaCmsData` (editable via admin).
Static (code-only): `LiveScheduleClass`, `BusinessProgram`, `CoachingDiscipline`, `PracticeGuide`, `ClientTestimonial`, `RetreatResidency` (Kyoto, Engadin, Paros, Ubud — each with itinerary + suite tiers).
Flow objects: `ConciergeDraft` → `SavedInquiry`; `YogaFinderAnswers` → `YogaFinderRecommendation`.

---

## 7. Media & assets

- `public/assets/aistudio/` — hero fly-in (`hero_flyin_scrub.mp4`, all-intra for smooth scrubbing), ambient loops (pavilion, singing bowl, water stepping stones, herbal steam, India courtyard), reels (`VID-2026…`), ~17 `Joga_Strautmali_*` photos, posters.
- `public/videos/vanvita-sanctuary-film.mp4` — main film.
- `src/assets/images/` — 17 images (hero, retreats, library, logo/emblem).
- Everything is served from `public/`: `/assets/aistudio/...` (photos/videos) and `/images/...` (formerly `src/assets/images`, moved during the migration so no copy hack is needed).
- `ResilientImage` provides a fallback if an image fails.

---

## 8. Running it

```bash
# Node >= 22.12 required (see .nvmrc)
cd vanvita-v2
npm install
npm run dev        # http://localhost:3000 (also LAN)
npm run lint       # tsc --noEmit
npm run build      # -> .next/
npm run start      # serve the production build
```
Deploy on Vercel (zero config) or any Node host. Set `NEXT_PUBLIC_SITE_URL` (see `.env.example`) so canonical URLs, the sitemap and Open Graph tags use your real domain.

---

## 9. How to change things

| I want to… | Do this |
|---|---|
| Edit hero / footer / finder copy, email | Admin → *Website Copy & Backup* (or `DEFAULT_SITE_CONTENT`) |
| Add a teacher / post / yoga style / FAQ / programme | Admin tabs (or `vanvitaData.ts` for permanent defaults) |
| Change class timetable | `LIVE_SCHEDULE_CLASSES` (UTC times) |
| Change business pricing | `BUSINESS_PROGRAMS` + `CONTRACT_MODELS` etc. in `BusinessSection.tsx` |
| Change booking slots | `CONSULTATION_UTC_HOURS` |
| Change finder logic | `computeYogaFinderRecommendation` |
| Add a page | Add to `PageRoute` (`types/vanvita.ts`) and `PAGE_PATHS` (`lib/routes.ts`), create `app/(site)/<route>/page.tsx` + a view in `src/views/`, and add nav/footer links |
| Change colours/fonts | `src/index.css` tokens + Google Fonts link in `index.html` |
| Replace hero video | Re-encode per README (`-g 1 -keyint_min 1`) |

Remember: admin edits live in `localStorage` and override defaults for that browser; clear `vanvita_cms_store_v1` (or use *Reset to defaults*) to see new code defaults.

---

## 10. Content inventory (defaults)

4 teachers · 13 yoga styles · 4 online programmes · 10 live classes · 4 coaching disciplines · 3 business programmes · 6 practice guides · 4 retreat residencies (Kyoto, Engadin, Paros, Ubud) · 4 testimonials · 4 blog posts · 4 FAQs (`FAQ_ITEMS`).

---

## 11. README vs reality / issues found

**Documentation drift (README is outdated)**
1. Palette & fonts: README describes green "Morning Dew / Outfit"; code now uses **burgundy/rose + Instrument Sans/Marcellus**.
2. Home: README says it contains metrics, practice library, HerWAY, business previews. Actually Home = Hero + Finder + Styles Directory + Testimonials + FAQ; those other sections moved to their own pages (`KeyMetricsSection` is on **About** only).
3. README omits the **Journal** page and the **Admin CMS** entirely.
4. README Node/TypeScript versions were wrong. ✅ README rewritten for Next.js (Node ≥ 22.12, TypeScript 5.9).

**Dead code** — `HeroSection.tsx`, `PracticeMatcher.tsx`, `RetreatExplorer.tsx` are still not used by any page (~1,000 lines; kept on purpose, safe to delete). Retreat data is still used by the concierge. ✅ Unused packages and the irrelevant `GEMINI_API_KEY` env example were removed.

**Security / production readiness**
- Admin passcode defaults to **`vanvita2026`**, is **bundled in client JS** and editable in the UI. It is a UI gate only, not security. Anyone can open `#admin` and, with the passcode from the source, edit local content. Since the CMS is per-browser, this affects only that visitor — but it cannot be used to manage the real public site.
- **Inquiries are never transmitted.** Submitting the booking form only writes to the visitor's `localStorage`; the business gets nothing. A backend/email/CRM/form service (and a real calendar) is required before launch.
- The CMS can't update the live site for other visitors; it needs a real backend or git-based content workflow.
- Hard-coded metrics, testimonials, prices and retreat suites/availability (`remaining`) are placeholder data.
- Contact email is `hello@vanvitawellbeing.com` (displayed text, not a `mailto:` link).

**Product / UX**
- Admin link is only discoverable in the footer; `#admin` is publicly routable.
- ✅ Fixed by migration: per-page `<title>`/description/OG tags, sitemap, robots, and real `/journal/[slug]` article URLs.
- Heavy media: `public/` is ~84 MB (17 MP4s plus photos); consider compression/lazy loading and check mobile data usage.

---

## 12. Suggested next steps (priority order)

1. Wire the concierge to a real backend (email + Google Calendar/Calendly or a form service).
2. Decide the CMS strategy (headless CMS, or JSON in repo) and remove/secure `#admin`.
3. ✅ Node pinned (`engines` + `.nvmrc`).
4. Delete dead components/unused dependencies; refresh `README.md`.
5. Verify/replace placeholder metrics, testimonials, pricing and legal copy (privacy, terms, medical disclaimer).
6. Add real routes or at least per-page titles/meta for SEO; compress media.
