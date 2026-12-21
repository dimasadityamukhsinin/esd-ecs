# ESD in ECS

This project follows the **TOMO stack** (Next.js App Router + Sanity + Tailwind v4 + Biome). The full
conventions live in the studio's global `tomo-stack.md` rules; this file only records **deviations** from
them and what is specific to this project.

## Template rules (required)

- GROQ queries always use `defineQuery(...)` in `queries.ts`. After changing a schema or query, run `yarn typegen` and commit `sanity.types.ts` + `sanity/schema.json` (CI fails when they are out of sync). Use the `<QUERY_NAME>_RESULT` types from `@/sanity.types` instead of hand-writing data shapes.
- CMS data only goes through `fetchPageData` / `sanityFetch` (`sanity/lib/fetch.ts`), which handles cache tags and draft mode. Never call `client.fetch` directly.
- Draft mode embeds invisible markers (stega) in CMS strings. Strings used for LOGIC (class names, URLs, comparisons, keys) must go through `stegaClean(...)` from `next-sanity`; metadata already uses `stega: false`.
- New page or document type → add it to `utils/routes.ts` (`PAGE_ROUTES` / `ROUTES_BY_TYPE` — feeds the sitemap and the CMS link field), `presentationTool` (`sanity.config.tsx`: `mainDocuments` + `locations`), and `PAGES` in `e2e/smoke.spec.ts`.
- The React Compiler is on — don't add `useMemo`/`useCallback`/`memo` just for performance.
- CMS images ALWAYS render through `SanityImage` (`@/components/atoms/sanity-image`) with a real `sizes` value and `preload` on the LCP image — never `next/image` or `<img>` directly for Sanity assets. Query them as `image { ..., asset-> { _id, url, metadata { lqip, dimensions } } }` so the blur placeholder and size are known.
- Links go through `Link` (`@/components/atoms/link`), which handles external/new-tab, `mailto:`/`tel:` and `aria-current`.
- Security headers live in `next.config.ts`. When the project embeds a third-party script, iframe, font or API, add its host to the right `CSP` directive — a blocked request shows as a CSP error in the console.
- New singleton (page/settings document) → add its type to BOTH `hiddenDocumentTypes` and `singletonTypes` in `sanity/deskStructure/constants.ts`, and mount it with `S.document().schemaType(x).documentId(x)`.
- Server errors are reported from `instrumentation.ts`; never put secrets in error messages or route query strings anyway.
- Sanity env vars are read only in `sanity/env.tsx`, which stops the build with a clear message when the project ID / dataset is missing.
- `yarn knip` (also in CI) must pass: delete files and dependencies you stop using. `styled-components` stays — the Studio needs it.
- Keep `<main id="main">` (Layout) — the "Skip to content" link targets it.
- Rich text ALWAYS renders through `RichText` (`@/components/molecules/rich-text`), never `PortableText` directly — it turns the link/email/phone annotations into links and images into `SanityImage`. New annotations or block types get a renderer there.
- Fonts: `.woff2` files in `styles/fonts/`, registered with `next/font/local` in `styles/fonts.ts` (`fontVariables` is set on <html>), mapped in `styles/tailwind.css` with a var() fallback. No `@font-face` in SCSS.
- Detail pages from Sanity: add their `_type` → URL to `ROUTES_BY_TYPE` in `utils/routes.ts`, and `<JsonLd data={[breadcrumb(...), article(...) | product(...)]} />` (builders in `@/utils/jsonLd`, values stega-clean).

## Deviations from the TOMO stack

- **Student data lives in Neon Postgres, not Sanity.** The Sanity Free plan only has public datasets, so
  accounts, answers, scores, comments and notifications must never be stored there. `db/schema.ts`
  (Drizzle) + `db/index.ts`; tables are created by the plain SQL in `db/migrations/` (keep both in sync,
  apply with `node --env-file=.env.local scripts/db-migrate.mjs <file.sql>`). Rows point at Sanity
  documents by `_id` (`modulId`, `majorId`).
- **Login = Better Auth** (`utils/auth`, route `app/api/auth/[...all]`), email/password hashed with
  bcrypt so the accounts imported from Strapi keep their passwords. Roles: `student` | `lecturer`.
  Reset-password mail goes through Gmail SMTP (`utils/mail.ts`).
- **Scores are computed on the server** from the question definitions in Sanity — never trust a score
  sent by the browser. Modul total = sum of the question scores in sections marked `assessment`.
- **Questions reach the browser without their answers** (`app/your-learning/modul/[slug]/utils/view.ts`):
  blanks become numbered gaps, word banks and order-and-fill sentences are shuffled with a per-student
  seed, and the correct answer comes back only after submitting, only in practice sections. Note the
  Sanity dataset itself is public, so this keeps answers off the page, not secret.
- Modul URLs are `/your-learning/modul/<slug>/<section number>`; submissions are keyed by the question's
  `_key`, so reordering sections in the Studio doesn't lose answers.
- No CMS-edited links or videos in this project, so the template's `CmsLink`, `SanityVideo` and
  `utils/linkHref.ts` were removed (knip). Copy them back from the template if a schema ever needs
  `createLinkField` / `createVideoField`.
- No GSAP / Lenis (removed per the template README); Motion stays for page transitions only. No `footer` document — the
  footer only shows the logo from General settings, so `fetchPageData` has just `settingAPI`.
- Sign-up and profile updates go through server actions (they validate NIM and major), so Better Auth's
  `/sign-up/email` and `/update-user` HTTP routes are closed with `disabledPaths`. Login accepts the
  username (case-insensitive, like Strapi) or the email.
- **Lecturer dashboard** (`/dashboard`): results per modul (+ CSV), sending/deleting notifications.
  Content is still edited in the Sanity Studio at `/admin`, which needs a Sanity account invited to
  the project — separate from the site login. Score rule lives once in `totalScore` (`utils/learning`).
- Email changes are confirmed by a link sent to the NEW address only (`emailVerification` in
  `utils/auth`); some imported accounts have made-up old addresses.
- Pages that need the logged-in user are dynamic (they read cookies), so `revalidate` there only
  affects the CMS fetches.

## Project notes

- Created from the `tomostudio/next-interactive-starter` template.
- Migrated from Strapi (repo `esd-ecs-cms`, archived; Fly apps deleted) in Dec 2026. The migration
  scripts were removed afterwards (see git history); DB dumps are kept outside the repo.
- The Studio modul editor mimics the old Strapi LMS editor the lecturer knows: question types carry
  the Strapi names (Arrange, Drag and Drop, Fill in the blank - Left/Right Answer, Stack with Drag
  and Drop, Essay), sentences are entered part by part with an "Answer" tick on the blanks, sections
  are lettered A, B, C… and questions numbered Q1, Q2… (`sanity/components/modul-items.tsx`; from the
  item position, not stored). Sentence parts are read through `segmentsOf` (`utils/grading/sentence.ts`),
  which also still reads the older `[answer]` bracket strings.
