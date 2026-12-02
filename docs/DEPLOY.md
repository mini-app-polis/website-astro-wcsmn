# Deploy (Cloudflare Pages)

The site is a static Astro build deployed to Cloudflare Pages by CI: the
canonical pipeline from `mini-app-polis/.github` (`.github/workflows/ci.yml`)
builds it and uploads `dist`, the dev site from `dev` and production, after a
release, from `main`. Pages' own Git builds are off, so the project settings
below describe the site, not a build Pages runs. The build values come from
repository variables synced from Doppler by `infra`.

## Project settings

| Setting | Value |
| --- | --- |
| Framework preset | **Astro** |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | 22.12+ (`.nvmrc` pins 22) |
| Production branch | `main` |

`astro.config.mjs` sets `site: 'https://wcsmn.com'` (used for the sitemap and
canonical URLs) and `@astrojs/sitemap` emits `/sitemap-index.xml`, which
`public/robots.txt` points to.

## Environment variables

| Variable | Used for |
| --- | --- |
| `GOOGLE_CALENDAR_PUBLIC_API_KEY` | The homepage custom calendar fetches events from the Google Calendar API with this key. Set in Doppler (`prd`); infra syncs it to the repository (and locally in `.env`). |
| `CF_PAGES_BRANCH` | Footer version: `main` shows the release version; other branches show `dev@<branch>`. Set by CI's build (`ci.yml`). |
| `CF_PAGES_COMMIT_SHA` | Short SHA in the footer. Set by CI's build. |

See `src/lib/build.ts` and [RELEASING.md](RELEASING.md).

### Google Calendar API key setup

The key is a **client-side** key (it appears in the page's JS — expected for a
browser key). Lock it down in the Google Cloud Console:

1. Create an API key, then **restrict** it:
   - Application restriction → HTTP referrers → add `https://wcsmn.com/*` (plus
     your Cloudflare preview domains and `http://localhost:4321/*` for dev).
   - API restriction → Google Calendar API only.
2. Each organization's Google Calendar must be **public** ("Make available to
   public") for its events to be readable.
3. Set the key as `GOOGLE_CALENDAR_PUBLIC_API_KEY` in Doppler (`prd`); infra
   syncs it to the repository's variables, which the build reads.

Without the key the homepage shows a graceful notice and the `<noscript>`
Google-embed fallback; the rest of the site is unaffected. See `.env.example`.

## Deploys and the version line

A release on `main` is deployed once, by CI. The site is built from the
merged commit, before semantic-release's commit bumps `package.json`, so the
footer shows the version that commit declared: the release before this one.
The commit SHA beside it is this release's.

## The contact form

The contact form (`src/pages/contact.astro`) posts to `/v1/contact` on the API
named by `PUBLIC_API_URL`: the production API for `main` builds, the
development API for previews. It is protected by Cloudflare Turnstile (site key
from `PUBLIC_TURNSTILE_SITE_KEY`) plus a hidden honeypot field. Both variables
are set by infra, and a build without them stops. That endpoint is
separate infrastructure — this site only submits to it; it does not host it.

## Local production check

```bash
npm run build && npm run preview
```

The build is fully static; there is no server runtime to configure.
