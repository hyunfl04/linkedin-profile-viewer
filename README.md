# LinkedIn Profile Viewer

![CI](https://github.com/hyunfl04/linkedin-profile-viewer/actions/workflows/ci.yml/badge.svg)

A minimal, responsive web app that takes a public LinkedIn profile URL and renders a clean summary (profile header, experience, education, and skills). Built as a take-home software engineering internship project.

- **Live Demo:** https://linkedin-profile-viewer-u69s.vercel.app
- **Demo Video:** [Watch the ~7.5-min walkthrough](https://drive.google.com/file/d/1x0pQifEg4gm6d-_YAEiX4jwztOmJjh7H/view?usp=sharing)

## Tech Stack

- **Framework:** Next.js (App Router), TypeScript
- **Styling:** Tailwind CSS
- **Testing:** Vitest (unit & integration tests without requiring live API keys)
- **CI/CD:** GitHub Actions (`lint`, `typecheck`, `test`) + Vercel automatic deployments

## Data Sourcing Decision

LinkedIn does not provide a public, zero-cost API for fetching arbitrary user profiles. Several options were evaluated:

| Option | Status | Notes |
| :--- | :--- | :--- |
| RapidAPI LinkedIn API (option 1) | Rejected | Required a paid plan ($10/month) |
| RapidAPI LinkedIn API (option 2, v2) | Rejected | Returned HTTP `200 OK` with deprecated/empty responses |
| **Apify (`harvestapi/linkedin-profile-scraper`)** | **Selected** | No cookies required, free tier ($5 monthly credit, ~$0.004/profile), structured JSON output |

### Key Trade-offs & Risks
- **Latency:** Synchronous Apify runs typically take 5–10 seconds per uncached lookup.
- **Availability:** Upstream scraping actors depend on LinkedIn page structure and third-party availability.
- **Rate Limits / Quotas:** Free-tier credits cap the number of live lookups per month; errors are surfaced explicitly in the UI (`RATE_LIMITED`, `UPSTREAM_ERROR`, `NOT_FOUND`).

## Architecture Overview

- `src/types/profile.ts` — Domain types (`LinkedInProfile`, `ApiErrorResponse`).
- `src/lib/linkedin-url.ts` — URL validation and normalization (supports percent-encoded Unicode/Vietnamese slugs).
- `src/lib/apify-mapper.ts` — Maps raw Apify JSON payloads into a clean, normalized domain shape.
- `src/lib/profile-provider.ts` — `ProfileProvider` adapter interface + Apify implementation (`run-sync-get-dataset-items`).
- `src/app/api/profile/route.ts` — `GET /api/profile?url=...` route handler with dependency-injected `handleGetProfile` for easy testing.
- `src/app/page.tsx` — Minimal responsive UI handling idle, loading, error, and success states.

## Local Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone [https://github.com/hyunfl04/linkedin-profile-viewer.git](https://github.com/hyunfl04/linkedin-profile-viewer.git)
   cd linkedin-profile-viewer
   npm install
