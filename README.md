# Rasta
### Community-Verified Accessible Navigation for Indian Cities

**Project Viksit Bharat 2026 — Stage 2 Prototype**
Domain: Accessibility & Inclusion · PS16 — "A City Full of Barriers"
Built solo by **Harshvardhan Patil**, Indian Institute of Technology Guwahati

[**Live Demo →**](https://rasta-delta.vercel.app/) · [**Demo Video →**](YOUR_VIDEO_URL_HERE) · [Full Project Documentation](./PROJECT_DOCUMENTATION.md) · [Local Setup](#local-development)

---

## TL;DR

Rasta is a crowdsourced accessibility layer for Indian cities — think **Waze,
but for wheelchair accessibility**. Citizens discover verified accessible
places, get routed around barriers, and report new ones in under 30 seconds.
Built and shipped solo in a 72-hour window on a fully free, zero-billing-account
stack, after three separate paid-tier walls (Firebase Storage, Google Maps,
Google Cloud billing) forced real architecture decisions mid-build — documented
below, because how those decisions got made is as much the story as the app itself.

---

## Table of Contents

1. [The Problem](#the-problem)
2. [The Solution](#the-solution)
3. [Product Snapshot](#product-snapshot)
4. [Success Metrics](#success-metrics)
5. [Architecture](#architecture)
6. [Key Engineering Decisions](#key-engineering-decisions)
7. [Scope Decisions](#scope-decisions--whats-deliberately-not-here)
8. [Scalability Roadmap](#scalability-roadmap)
9. [Local Development](#local-development)
10. [Known Limitations](#known-limitations)

---

## The Problem

A wheelchair user travels to a new city and finds that many public buildings,
transport stations, and restaurants are inaccessible — and there's no way to
know that in advance. Existing map apps route around traffic; none of them
route around barriers.

- **2.68 Cr+** Indians live with a disability (Census of India, 2011)
- **~20%** of that population reports a movement/mobility disability — the largest single category
- The government's **Accessible India Campaign (Sugamya Bharat Abhiyan)** has
  funded real ramps, lifts, and accessible infrastructure for a decade —
  but there's still no citizen-facing way to **discover** which specific
  locations have it, or **flag** it the day a lift breaks

The infrastructure gap and the information gap are two different problems.
Rasta only solves the second one — deliberately (see [Scope Decisions](#scope-decisions--whats-deliberately-not-here)).

## The Solution

Rasta applies the same crowdsourced-verification loop that made Waze and
Google Maps trustworthy at scale, pointed at accessibility data specifically:

```
Search a place → See verified accessibility features → Get a wheelchair-aware
route → Confirm it on-site (builds trust) or report a new barrier (closes
the loop for the next person) → Report appears live on the map instantly
```

## Product Snapshot

| Feature | What it does | Why it's there |
|---|---|---|
| **Accessible Place Directory** | Search & filter real, verified locations by category | Turns "is this accessible?" from a guess into a lookup |
| **Wheelchair-Aware Route Planner** | Real street routing via a dedicated wheelchair profile, with automatic fallback tiers | A route across a river bridge or into a large campus shouldn't just fail — see [Engineering Decisions](#key-engineering-decisions) |
| **Crowdsourced Verification** | One-tap "confirm this is accessible" | Trust compounds — a place verified by 12 people is more credible than a one-time survey |
| **Report-a-Barrier** | Category + description + photo, live on the map in seconds | Accessibility infrastructure degrades faster than any static audit can track; this is the feedback loop that catches it |

## Success Metrics

*(This prototype isn't instrumented with analytics yet — but a real product
needs a North Star Metric from day one, not bolted on later. This is what
we'd track.)*

**North Star Metric:** Weekly **Verified-Accessible Routes Completed** —
a route request that resolves to a place carrying 3+ community verifications.

**Supporting metrics:**

| Metric | What it tells us |
|---|---|
| Reports submitted / week | Community engagement — is the feedback loop actually being used? |
| Verification rate (% of places with 3+ verifications) | Data trust — is the directory becoming reliable over time? |
| **Route completion rate** (% of routes returned as `wheelchair`/`foot-walking`/`driving-car` vs. `straight-line`) | Routing data coverage — already instrumentable *today*, since `getAccessibleRoute()` returns which tier succeeded. No new logging needed, just a dashboard. |
| Report-to-resolution time | Real-world impact, once an authority-facing dashboard exists (Phase 2) — the metric that matters most, and the hardest one to earn |

## Architecture

```
React + Vite (client, deployed on Vercel)
   │
   ├── Leaflet + OpenStreetMap        (map rendering — zero API key)
   ├── OpenRouteService               (wheelchair-aware routing — free key)
   ├── Firebase — Firestore + Auth    (real-time data, anonymous sessions)
   └── Cloudinary                     (barrier report photo hosting)
```

Full tech stack, rationale per layer, and the target production architecture
(Node/Express + PostgreSQL+PostGIS + a self-hosted routing engine) are in
[`PROJECT_DOCUMENTATION.md`](./PROJECT_DOCUMENTATION.md#6-system-architecture).

## Key Engineering Decisions

Three separate services hit a paid-tier wall mid-build — each one required a
real architecture decision under time pressure, not just a workaround. That
decision trail is the most TPM-relevant part of this repo, so it's documented
here rather than buried in commit history.

| Decision | Alternative | Why we moved | Tradeoff accepted |
|---|---|---|---|
| Firebase (Firestore + Auth) instead of custom Node/Express + PostgreSQL | Stage 1's original proposed backend | Solo dev, 72-hour window — a managed backend meant zero server provisioning and real-time sync out of the box | Firestore's query model is weaker for complex geospatial queries at scale — migration path to PostGIS documented |
| Cloudinary instead of Firebase Cloud Storage | Firebase Storage (same ecosystem as the rest of the backend) | Firebase Storage now requires the paid Blaze plan — and a linked card — even at free-tier usage volume. Hard blocker for a self-funded student team | One more service to configure, instead of a single unified Firebase stack |
| Leaflet + OpenStreetMap instead of Google Maps Platform | Google Maps JavaScript API + Directions API | Google Cloud requires a billing/UPI mandate just to *generate an API key*, regardless of actual usage | Slightly less default visual polish than Google Maps; mitigated with custom map styling |
| 3-tier routing fallback: `wheelchair` → `foot-walking` → `driving-car` → straight line | A single fixed routing profile | Real OpenStreetMap accessibility tagging is sparse in Indian cities — a single profile fails outright on real routes (river bridges, large campuses) | Fallback tiers trade routing precision for completeness — and the UI is honest about which tier succeeded, rather than pretending every route is wheelchair-optimized |
| Anonymous Firebase Auth, no signup flow | Full account creation | Reporting a barrier needed to take under 30 seconds — a login wall kills that instantly | No persistent per-user reputation/trust profile yet (Phase 2) |

## Scope Decisions — what's deliberately *not* here

A prototype that tries to do everything runs out of time before it does
anything well. These were cut on purpose, not missed:

- **No barrier-avoiding routing algorithm.** Routes surface nearby barrier
  reports; they don't yet reroute around them automatically. That needs a
  self-hosted routing graph weighted by our own report data — a real Phase 2
  scope, not a 72-hour one.
- **No authority-facing dashboard.** Reports are visible to citizens
  immediately; getting them into a municipal triage workflow is a separate
  stakeholder problem (who owns resolution?) that deserves its own scoping,
  not a bolted-on admin panel.
- **No moderation queue.** Verification counts self-regulate trust for now;
  a real moderation system is warranted once report volume could include bad-faith submissions.
- **No login/account system.** Anonymous auth was a deliberate usability
  choice (see above), not a shortcut — but it means no long-term per-user
  history yet.

## Scalability Roadmap

Condensed here; full detail in
[`PROJECT_DOCUMENTATION.md`](./PROJECT_DOCUMENTATION.md#8-scalability-plan).

1. **Data layer:** Firestore → PostgreSQL + PostGIS once geospatial query complexity outgrows Firestore's model
2. **Routing:** OpenRouteService's shared graph → a self-hosted engine (GraphHopper/OSRM) weighted by Rasta's own crowdsourced barrier reports
3. **Moderation:** community upvotes → a dedicated moderation queue as report volume grows
4. **Coverage:** city-by-city seeding via partnerships with local government bodies, NGOs, or campus accessibility cells — the Accessible India Campaign's existing audits are a natural first data partner

## Local Development

Full step-by-step setup (Firebase, Cloudinary, OpenRouteService, all free,
no credit card anywhere in the stack) is below. If you just want to see the
product, use the [live demo link](YOUR_DEPLOYED_URL_HERE) at the top instead.

### 1. Install dependencies

```bash
cd rasta-app
npm install
```

### 2. Create a Firebase project (free tier is enough)

1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Add project**
2. Click the **web icon (`</>`)** to register a web app — copy the config values shown
3. Enable:
   - **Build > Firestore Database** → Create database (test mode, then apply `firestore.rules`)
   - **Build > Authentication** → Sign-in method → enable **Anonymous**

### 3. Set up Cloudinary (free, no credit card — photo uploads)

1. Sign up at [cloudinary.com/users/register/free](https://cloudinary.com/users/register/free)
2. Copy your **Cloud name** from the dashboard homepage
3. **Settings → Upload → Upload presets → Add upload preset**
4. Set **Signing Mode** to **Unsigned**, save, copy the preset name

### 4. Set up OpenRouteService (free, no credit card — wheelchair routing)

1. Sign up at [openrouteservice.org/dev/#/signup](https://openrouteservice.org/dev/#/signup)
2. Dashboard → create a token (Standard plan)
3. Copy the API key

Optional — skip it and routing falls back gracefully to a straight line.

### 5. Configure and run

```bash
cp .env.example .env   # fill in values from steps 2-4
npm run dev
```

First load auto-seeds Firestore with 10 real Guwahati landmarks.

### 6. Apply Firestore security rules

Firebase Console → Firestore Database → Rules → paste in `firestore.rules` → Publish.

### 7. Build & deploy

```bash
npm run build
```

Deploy `dist/` to Vercel or Netlify (zero-config Vite preset on both). Add
the same env vars to your hosting provider's dashboard.

**Demo mode tip:** recording outside Guwahati? Set `VITE_DEMO_ORIGIN_LAT` /
`VITE_DEMO_ORIGIN_LNG` in `.env` (e.g. `26.1445` / `91.7362`) to fake "your
location" as a real Guwahati point, so routing runs against real streets
instead of falling back to a cross-country straight line.

## Project Structure

```
src/
  components/     UI building blocks (map, cards, badges, header, toast)
  hooks/          usePlaces / useReports — Firestore live sync + seeding
  lib/            firebase.js, seedData.js, cloudinary.js, routing.js (ORS + fallback chain)
  pages/          Home.jsx (directory + map), ReportBarrier.jsx (report form)
firestore.rules    Firestore security rules
```

## Known Limitations

- Reports don't yet feed back into the routing graph — a report shows near
  a route but won't reroute you around it automatically (Phase 2)
- Route quality varies by location depending on OSM tagging density —
  handled with the 3-tier fallback above, not hidden from the user
- Seed dataset accessibility attributes are team estimates for demo
  purposes, not an official accessibility audit
- No moderation queue yet for disputed reports

---

*Built for Project Viksit Bharat 2026, a National-Level Innovation Hackathon
organized by Frontend Arena.*
