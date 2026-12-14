# TAREK EMAD — portfolio

Independent Next.js App Router / TypeScript site with GSAP and a persistent raw WebGL ember stage. All work media comes from the owner's 21-file portfolio pack. This directory is separate from SUBSC.

## Local development

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

`TEST_URL` runs browser checks against an existing server. The default test server is localhost:3100. `REVIEW_URL` gives `node scripts/capture-preview.mjs` the deployed review URL for a fresh set of screenshots.

## Content

Project data: `src/lib/projects.ts`. Identity, navigation, scenes, and the single unconfirmed contact-email constant: `src/lib/config.ts`. Original content documents: `content/`. Real assets: `public/portfolio/`.

The email remains **hello@example.com** until the owner confirms an address. SUBSC is a design-direction teaser; UI/UX LAB is explicitly in progress. HOR and LUCÍR show the supplied logos and click-to-play videos while additional screens are unavailable. No replacement work imagery has been invented.

## Owner review

See `reports/round2-review.md` for current changes, A–H status, motion timings, verification, limitations, screenshots and deployment access status. `reports/review.md` retains the prior hosted-build review.

## Round 2

Manual ENTER is required on the first visit in a tab, including direct project links. Navigation and reloads in the entered session do not replay the gate. SOUND deliberately says PENDING: no licensed beat has been supplied or approved. Set `soundtrack.src` and record its approved licence in `src/lib/config.ts` to enable the player. It loops at 24% volume and pauses for films and hidden tabs.

Particle tiers are capped at 42,000 / 22,000 / 7,000 / 2,600, with an 850-point Canvas fallback and automatic quality reduction. Reduced motion stops continuous rendering and idle travel. The radial text map affects display type; reading copy stays sharp and portrait/media styling is unchanged.

Current verification and exact deployment status: `reports/round2-review.md`. The Vercel project is linked locally; preview deployment requires an authenticated CLI or Vercel connector.
