# Architecture

Angular 21, TypeScript, standalone components, plain CSS with custom properties (no UI library),
Material Symbols and Manrope/Inter from Google Fonts. Hosted on Vercel as a static SPA
(`vercel.json` rewrites every path to `index.html`).

Longer design notes live outside this repo in the parent folder `project-structure/`
(`01-architecture.md` to `04-platform-plan.md`). Where they disagree with the code, the code wins.

## Data flow

`apps.config.ts` -> `app.routes.ts` builds routes per app -> shared page components read the app by
`data.appSlug` and render copy from `shared/content/*.content.ts`. `SeoService` sets title and meta
tags per page.

## Observability

- `observability/logger.ts`: structured JSON log records (`level`, `msg`, `ts`, `product`).
- `observability/sentry.ts`: dynamic-imports `@sentry/angular` only when `SENTRY_DSN` was baked in
  at build time by `scripts/build.mjs`. When unset, the Sentry chunk is never requested.
- `analytics/`: PostHog (EU), loaded only on nextjedi.com when a Vercel production build had
  `POSTHOG_KEY`. Events: `$pageview`, `$pageleave`, `store_link_clicked`, `form_started`,
  `form_submitted`, `form_failed`, `feedback_submitted`, `sign_in_started`, `signed_in`,
  `sign_in_failed`, `signed_out`, `api_error`. Every event carries `product` and `environment`.
  Nothing is stored in the browser, so each full page load counts as a new anonymous visitor, and
  the sign-in steps before and after the Identity redirect cannot be joined per visitor. Never send
  names, email addresses or message text; `sanitize.ts` strips URL queries (campaign tags stay) and
  drops ad click IDs and search words. The privacy policy promises that form entries are deleted
  after 12 months; platform-api does not do this automatically yet.
  Changing what is collected means updating section 13 of the privacy policy.

## Deploys

Pushing `master` deploys production on Vercel. PRs should get preview deploys (verification is
tracked in NEX-1063). `make e2e BASE_URL=<url>` smoke-tests a deployment.
