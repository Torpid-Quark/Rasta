# Project Documentation — Rasta

**Project Viksit Bharat 2026 — Stage 2 Prototype Submission**
Domain: Accessibility & Inclusion | Problem Statement 16 — "A City Full of Barriers"
Team: Harshvardhan Patil (Solo), Indian Institute of Technology Guwahati

---

## 1. Problem Statement

A wheelchair user travels to a new city and finds that many public buildings,
transport stations, and restaurants are inaccessible. Reliable accessibility
information is almost impossible to find — existing map applications show
routes and traffic, but never whether a place is actually reachable by
someone with a mobility impairment.

## 2. Who this affects

- **2.68 Cr+** Indians live with a disability (Census of India, 2011)
- **~20%** of that population reports a movement/mobility disability — the single largest category
- Despite government investment through the **Accessible India Campaign
  (Sugamya Bharat Abhiyan)** building ramps, lifts, and accessible
  infrastructure, there is currently **no citizen-facing way to discover
  which specific locations have that infrastructure**, or to flag it when
  it's broken or blocked.

## 3. Our Solution

Rasta applies the crowdsourced-verification model that made Waze and Google
Maps work at national scale to accessibility data specifically:

1. **Accessible Place Directory** — browse and search verified wheelchair-accessible locations
2. **Step-Free Route Planner** — walking directions that surface known barriers on the path
3. **Crowdsourced Verification** — citizens confirm accessibility features with one tap
4. **Report-a-Barrier** — one-tap flagging of a newly discovered barrier, with photo evidence, visible to everyone instantly

This closes the loop the problem statement describes: awareness → access →
continuous community-maintained accuracy.

## 4. Feature Detail & User Flow

```
Open app → Search / browse directory → Select a place
   → View verified accessibility features → Get accessible route
   → (on-site) Confirm accessibility OR Report a new barrier
   → Report/verification appears live on the map for the next user
```

Design principles behind this flow:
- **Offline-first mindset**: directory data is small and cacheable, built with patchy Tier-2/3 connectivity in mind.
- **Trust scoring**: verification counts build confidence in a place's status over time, reducing reliance on manual moderation as the user base grows.
- **Low friction**: no mandatory account creation (anonymous auth) — reporting a barrier should take under 30 seconds.

## 5. What's functional in this prototype

| Feature | Status |
|---|---|
| Accessible Place Directory (search, filter, 10 seeded Guwahati locations) | ✅ Working |
| Live map with color-coded status markers | ✅ Working |
| Wheelchair-aware walking route via OpenRouteService | ✅ Working |
| Nearby-barrier surfacing along a route | ✅ Working |
| Crowdsourced verification (tap to confirm) | ✅ Working |
| Report-a-Barrier (category, description, photo, geolocation) | ✅ Working |
| Real-time sync across users (Firestore) | ✅ Working |
| True barrier-avoiding routing algorithm | 🔜 Phase 2 (see Future Scope) |
| Authority-facing moderation dashboard | 🔜 Phase 2 |
| Multi-language support | 🔜 Phase 2 |

## 6. System Architecture

**Prototype architecture (this submission):**

```
React + Vite (client, hosted on Vercel/Netlify)
   │
   ├── Leaflet + OpenStreetMap  (map rendering — no API key)
   │
   ├── OpenRouteService         (wheelchair-profile routing — free key)
   │
   ├── Firebase
   │     ├── Firestore        (places, reports — real-time)
   │     └── Authentication   (anonymous sessions)
   │
   └── Cloudinary              (barrier report photo hosting, unsigned client upload)
```

**Target production architecture (Stage 1 proposal, scale-up path):**

```
Client Layer:       Mobile App — React Native (iOS & Android)
API/Backend Layer:  REST API — Node.js + Express · Auth Service
Data Layer:         PostgreSQL + PostGIS (geospatial queries at scale) · Cloud Storage
External Services:  OpenStreetMap + GraphHopper (custom routing engine) ·
                     Push Notifications · Content moderation queue
```

**Why the prototype's stack looks like this:** every service was chosen to
require zero billing account, anywhere, for a self-funded solo student team —
without compromising on being a genuinely working, deployable app.
Leaflet + OpenStreetMap needs no API key at all. OpenRouteService's free tier
needs only an email signup, and its `wheelchair` routing profile is a better
fit for this problem statement than generic walking directions — it factors
in curb ramps and known barriers from OpenStreetMap data. Cloudinary replaces
Firebase Cloud Storage for the same reason: Firebase now requires its paid
Blaze plan (and a linked billing card) to provision Storage at all, even at
free-tier usage volumes. The migration path to PostgreSQL+PostGIS and a
self-hosted routing engine is straightforward once query complexity and
report volume outgrow these managed free tiers — see Section 8.

## 7. Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18, Vite, Tailwind CSS | Fast dev cycle, small bundle, easy to deploy as a web app (no app-store review needed for a demo) |
| Client-side Routing | React Router | Simple client-side navigation between directory and report flow |
| Maps | Leaflet + OpenStreetMap | Renders the live map with zero API key, zero billing account |
| Accessible Routing | OpenRouteService (`wheelchair` profile) | Free-tier routing that factors in curb ramps & barriers from OSM data — a better fit for this problem than generic walking directions |
| Backend | Firebase (Firestore, Auth) | Real-time sync and anonymous auth without custom server infrastructure |
| Image hosting | Cloudinary | Free-tier direct-from-browser photo uploads with no billing account required |
| Icons | lucide-react | Lightweight, consistent iconography |

## 8. Scalability Plan

- **Data layer**: migrate from Firestore to PostgreSQL + PostGIS once the
  directory needs complex geospatial queries (e.g., "accessible places within
  a custom-shaped service area") that Firestore's query model can't express
  efficiently.
- **Routing**: move from OpenRouteService's shared public routing graph to a
  self-hosted routing engine (GraphHopper or OSRM) with a graph weighted by
  Rasta's own crowdsourced barrier reports, so routes actively avoid newly
  reported barriers in real time rather than only surfacing them nearby.
- **Moderation**: introduce a dedicated moderation queue and trust-score
  algorithm as report volume grows past what community upvotes can
  self-regulate.
- **Coverage**: seed data is India-wide city-by-city as local government
  bodies, NGOs, or campus accessibility cells partner in — the Accessible
  India Campaign's existing infrastructure audits are a natural first data
  partnership.

## 9. Impact

- Turns existing but undiscoverable accessibility infrastructure (built under
  Sugamya Bharat Abhiyan and similar programs) into something citizens can
  actually find and rely on.
- Creates a continuously self-correcting dataset — accessibility infrastructure
  degrades (broken lifts, blocked ramps) faster than any one-time survey can
  track; crowdsourcing closes that gap.
- Gives citizens with disabilities a way to act (report) rather than just
  encounter barriers passively, and gives their reports a visible effect —
  the core habit loop that made citizen-reporting apps sticky elsewhere.

## 10. Future Scope

1. Barrier-avoiding routing algorithm (not just barrier-surfacing)
2. Authority-facing dashboard so municipal bodies can triage and resolve reported barriers
3. Multi-language support (Assamese, Hindi, and other regional languages)
4. Emergency-assistance button for citizens stranded by an inaccessible route
5. Integration with existing government accessibility datasets where available

## 11. Team

**Harshvardhan Patil** — Team Lead & sole developer
Biosciences and Bioengineering, Indian Institute of Technology Guwahati
