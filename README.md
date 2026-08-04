# Rasta — Community-Verified Accessible Navigation

**Project Viksit Bharat 2026 | Stage 2 Prototype**
Domain: Accessibility & Inclusion — PS16, "A City Full of Barriers"
Team: Harshvardhan Patil, IIT Guwahati

Rasta helps mobility-impaired citizens discover, navigate to, and report on
wheelchair-accessible places across Indian cities — using the same
crowdsourced-verification model that made Waze and Google Maps work at scale,
applied to a problem no map app currently solves.

---

## What's built in this prototype

- **Accessible Place Directory** — search & filter verified places by category, seeded with 10 real Guwahati landmarks
- **Step-Free Route Planner** — walking directions from your location to any place, with nearby barrier reports surfaced on the same path
- **Crowdsourced Verification** — one-tap "confirm this is accessible" that raises a place's trust status
- **Report-a-Barrier** — category + description + optional photo, pinned live on the map for everyone else

The app runs in two modes:
- **Local demo mode** (no setup): seed data only, nothing persists between reloads. Good for quickly viewing the UI.
- **Full mode** (Firebase + Cloudinary + OpenRouteService configured): live map, real-time Firestore sync, working reports and verification, photo uploads, wheelchair-aware routing.

---

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 18 + Vite, Tailwind CSS, React Router |
| Maps | Leaflet + OpenStreetMap (`react-leaflet`) — no API key, ever |
| Routing | OpenRouteService `wheelchair` profile — free key, factors in curb ramps & barriers from OSM data |
| Backend | Firebase — Firestore (data), Authentication (anonymous) |
| Image hosting | Cloudinary (barrier report photos — free tier, no card required) |
| Icons | lucide-react |

We chose a managed backend (Firebase) over a custom Node/Express + PostgreSQL
server so a solo developer could ship a genuinely working, deployable
prototype inside a 72-hour window. The Stage 1 architecture (Node/Express +
PostgreSQL+PostGIS) remains the intended production target as usage scales —
see `PROJECT_DOCUMENTATION.md` for that roadmap.

---

## Getting started

### 1. Install dependencies

```bash
cd rasta-app
npm install
```

### 2. Create a Firebase project (free tier is enough)

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Add project**
2. Once created, click the **web icon (`</>`)** to register a web app — copy the config values shown
3. In the left sidebar, enable:
   - **Build > Firestore Database** → Create database (start in test mode, then apply `firestore.rules` below)
   - **Build > Authentication** → Sign-in method → enable **Anonymous**

_(No Firebase Storage step — see step 3 below for why we use Cloudinary instead, which needs no billing plan.)_

### 3. Set up Cloudinary (free, no credit card — handles barrier report photos)

Firebase Cloud Storage now requires the Blaze (pay-as-you-go) plan even for
free-tier usage, which requires a credit card. Cloudinary's free tier doesn't.

1. Sign up at [cloudinary.com/users/register/free](https://cloudinary.com/users/register/free) — no card required
2. Your **Cloud name** is shown right on the dashboard homepage after signup
3. Go to **Settings (gear icon) > Upload > Upload presets > Add upload preset**
4. Set **Signing Mode** to **Unsigned** (allows secure client-side uploads with no secret key in your code), save, and copy the preset name

### 4. Set up OpenRouteService (free, no credit card — wheelchair-aware routing)

The map itself (Leaflet + OpenStreetMap tiles) needs zero setup — no key,
no account, nothing. Routing is a separate, optional step:

1. Sign up at [openrouteservice.org/dev/#/signup](https://openrouteservice.org/dev/#/signup) — email + password only, no card
2. From your dashboard, create a new token (the default "standard" plan is plenty)
3. Copy the API key

If you skip this step entirely, the app still runs fine — "Get accessible
route" just draws a straight line between you and the destination instead of
a real wheelchair-aware street route, with a note in the UI saying so.

### 5. Configure environment variables

```bash
cp .env.example .env
```

Fill in every value from steps 2, 3, and 4.

### 6. Apply Firestore security rules

Open **Firestore Database > Rules** in the Firebase Console, paste in the
contents of `firestore.rules` from this repo, then Publish.

### 7. Run it

```bash
npm run dev
```

Open the printed local URL. The first load auto-seeds Firestore with the
10 starter places from `src/lib/seedData.js` — you only need to do this once
per Firebase project.

### 8. Build & deploy

```bash
npm run build
```

Deploy the `dist/` folder to **Vercel** or **Netlify** (both have free tiers
and a `vite` preset that needs zero config) — or run `npm run preview` to
sanity-check the production build locally first.

Remember to add the same environment variables from your `.env` file to your
hosting provider's dashboard (Vercel: Project Settings > Environment
Variables).

---

## Project structure

```
src/
  components/     UI building blocks (map, cards, badges, header, toast)
  hooks/          usePlaces / useReports — Firestore live sync + seeding
  lib/            firebase.js (config), seedData.js (starter dataset), cloudinary.js (photo uploads), routing.js (ORS wheelchair routing)
  pages/          Home.jsx (directory + map), ReportBarrier.jsx (report form)
firestore.rules    Firestore security rules
```

## Known limitations (by design, for a 72-hour prototype)

- Routing uses OpenRouteService's `wheelchair` profile, which already avoids
  stairs and steep curbs where OpenStreetMap data supports it — but reports
  submitted inside Rasta don't yet feed back into that routing graph (a report
  shows nearby on the map, but won't reroute you around it automatically).
  A self-hosted routing engine weighted by our own crowdsourced reports is the
  natural next step (see `PROJECT_DOCUMENTATION.md` Future Scope).
- OSM's wheelchair-accessibility tagging is sparser in some Indian cities than
  others, so route quality varies by location — it falls back to a straight
  line if ORS can't find a routable path at all.
- Seed dataset accessibility attributes are team estimates for demo purposes,
  not the output of an official accessibility audit.
- No moderation queue UI yet for disputed reports (flagged as Phase 2).
