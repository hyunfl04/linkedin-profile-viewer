#### 2. `AI_USAGE.md`
```markdown
# AI Usage Disclosure

AI assistance (Gemini) was used as a pair-programming tool during this project:

- **Architecture & Boilerplate:** Drafted initial TypeScript domain types (`src/types/profile.ts`), URL validator (`src/lib/linkedin-url.ts`), Apify data mapper (`src/lib/apify-mapper.ts`), provider adapter (`src/lib/profile-provider.ts`), API route (`src/app/api/profile/route.ts`), and responsive UI (`src/app/page.tsx`).
- **Testing & CI Debugging:** Helped scaffold Vitest unit/integration tests and GitHub Actions CI (`.github/workflows/ci.yml`), and diagnosed two real issues encountered during setup:
  1. `vitest@5` peer dependency conflict with `@types/node@20` (resolved by pinning `vitest@3`).
  2. GitHub Actions `typecheck` failure on `src/app/layout.tsx` due to missing `.next/types` in a clean runner (resolved by running `next typegen && tsc --noEmit`).
- **Review & Verification:** All code was reviewed locally, tested against real Apify JSON datasets (including percent-encoded Vietnamese LinkedIn slugs), verified with `npm run lint`, `npm run typecheck`, and `npm test`, and deployed live on Vercel.