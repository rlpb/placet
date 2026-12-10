# Applying the fixes per platform

Find where the final HTML is produced before editing. Global elements (footer with P.IVA, consent banner, fonts, analytics) belong in the **shared layout**, not in individual pages.

## Plain HTML / static site
Layout is duplicated in every file: apply footer/banner changes to all pages (or introduce a tiny build step / server-side include). Copy `placet-consent.js/.css` to the site root, fonts to `/fonts/`. Headers: `_headers` (Netlify, Cloudflare Pages), `vercel.json`, `.htaccess`/nginx for classic hosting. 404 page: `404.html`.

## Next.js (App Router)
- Layout: `app/layout.tsx` (`<html lang="it">`, footer, `<Script src="/placet-consent.js" strategy="afterInteractive" />` or a plain `<script defer>`), CSS imported once.
- Fonts: `next/font/google` (self-hosted at build time); remove any `<link>` to Google.
- Analytics: render `@next/third-parties` / `<Script>` only inside a client component that checks `window.PlacetConsent?.has('analytics')` and listens for `placet:consent`.
- Metadata: `export const metadata` (`title`, `description`, `alternates.canonical`, `openGraph`, `robots`), `app/sitemap.ts`, `app/robots.ts`, `app/not-found.tsx`, `app/icon.svg`, `app/opengraph-image.png`.
- Headers: `next.config.*` `headers()` (template `assets/headers/next.config.headers.mjs`); strict CSP with nonces via middleware.
- Secrets: only in server components/route handlers; never `NEXT_PUBLIC_` for secret keys.

## Astro
`src/layouts/*.astro` for the shared shell; fonts via `@fontsource` or the Fonts API; `@astrojs/sitemap`; `src/pages/404.astro`; static assets in `public/`; headers via the host (`public/_headers` on Netlify/Cloudflare).

## Nuxt / Vue
`app.vue` or `layouts/default.vue`; `useHead`/`useSeoMeta` for metadata; `@nuxt/fonts` (local), `@nuxtjs/sitemap`, `error.vue`; route rules or `nitro.routeRules` for headers. Vite + Vue SPA: put meta in `index.html`, consider prerendering for SEO.

## SvelteKit
`src/routes/+layout.svelte`, `<svelte:head>`, `src/routes/+error.svelte`, `src/hooks.server.ts` to set headers, `static/` for assets.

## React SPA (Vite/CRA)
All meta in `index.html` is the same for every route: for SEO prefer prerendering/SSR (Astro, Next, React Router framework mode) or at least per-route titles; serve a real 404 from the host for unknown paths when possible.

## WordPress
- Footer data: theme footer widget/template part (child theme, never edit the parent theme).
- Fonts: disable Google Fonts in theme/builder settings or use a local-fonts plugin; remove Gravatar (Settings → Discussion → avatars).
- Consent: a CMP plugin configured as in `cookies-consent.md`, or enqueue `placet-consent.js` and mark scripts with `type="text/plain" data-consent="…"` (via `script_loader_tag` filter).
- Security: updates, remove unused plugins, 2FA, `DISALLOW_FILE_EDIT`, security headers in `.htaccess`/server config, disable XML-RPC if unused, backups.
- SEO: core sitemap or an SEO plugin; one SEO plugin only.

## Shopify
Theme code in `layout/theme.liquid` and sections; use Shopify's **Customer Privacy API** / a CMP app that integrates with it so Shopify pixels respect consent; footer legal data in the footer section; legal pages in Settings → Policies (rewrite the generated templates for Italy); checkout button wording and GPSR fields via product metafields shown on the product template. Remove the ODR link from the generated policies.

## Wix, Squarespace, Webflow, Framer
Closed platforms: use their built-in cookie banner/consent settings (enable "reject" and equal buttons where possible), their SEO settings, custom code injection only for small additions; check which scripts the platform injects with `audit-live.mjs` and report limits the owner cannot fix (e.g. platform-level third parties) honestly.
