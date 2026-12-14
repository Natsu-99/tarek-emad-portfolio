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

Project data: `src/lib/projects.ts`. Identity, navigation, scenes, and contact email: `src/lib/config.ts`. Original content documents: `content/`. Real assets: `public/portfolio/`.

The public contact email is **tarekemad73@gmail.com**. SUBSC is a design-direction teaser; UI/UX LAB is explicitly in progress. HOR and LUCÍR show the supplied logos and click-to-play videos while additional screens are unavailable. No replacement work imagery has been invented.

## Owner review

[Open the portfolio](https://tarek-emad-portfolio.onrender.com/) or see the [recordings and downloads](https://tarek-emad-portfolio.vercel.app/round7-review/index.html) and [hosted measurements](https://tarek-emad-portfolio.vercel.app/round7-review/evidence.html). The latest test results and remaining checks are in STATUS.md.

Render deploys the main branch. The three films, review recordings and measurement files are hosted separately on Vercel. Keep those local copies under public/portfolio and public/round7-review when updating the media host. Git excludes the media, original documents and working reports. Browser tests record to reports/reviews.
