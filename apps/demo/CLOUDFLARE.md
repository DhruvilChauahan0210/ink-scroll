# Moving the site to Cloudflare

Nothing here has been deployed. The build was tested on a local server that
follows Cloudflare's rules (`scripts/serve-static.mjs`), not on Cloudflare.

## Build and look at it here

    npm run build:static --workspace=apps/demo
    node apps/demo/scripts/serve-static.mjs 3230

The build stops if `out/` would not fit the free plan (20,000 files, 25 MiB a
file, 2,000 redirects). On 2026-12-23 it was 14,692 files and 326 redirects.

## Going live

The owner wants it free (2026-12-23): Cloudflare Pages, at `svg-scroll-draw.pages.dev`.

1. The address is already in the code. The name is only certain once the project
   exists; if Cloudflare gives another, run
   `node apps/demo/scripts/set-site-url.mjs https://THE-ADDRESS`, then
   `npm run registry:build` and `npm run sitemap:dates` in `apps/demo`.
2. Push the branch `feat/static-host`.
3. **Owner:** make a free Cloudflare account. No domain, no paid plan.
4. In Cloudflare: Workers & Pages → create → Pages → connect the GitHub repository:
   - project name: `svg-scroll-draw`
   - production branch: `feat/static-host`, then `main` once it is merged
   - framework preset: none
   - build command: `npm run build:lib:lowmem && npm run build:icons && npm run build:static --workspace=apps/demo`
   - build output directory: `apps/demo/out`
   - environment variable: `NODE_VERSION` = `26.15.1` (the current LTS; raise it when a Node security release comes out)
5. When the address works, merge the branch to `main`.
6. **Owner:** add the address to Google Search Console and Bing, submit `/sitemap.xml`.
7. When Vercel serves again: make the old project only redirect, every path to
   the same path here, permanently (308), and keep it for good.

## What changes without a server

- Star count and npm figures are as fresh as the last build. For daily figures,
  add a deploy hook in Cloudflare and call it from a scheduled GitHub workflow.
- `next/image` sends the original webp files, not resized ones.
- Vercel Web Analytics stops. Cloudflare Web Analytics is the free replacement.
- `.github/workflows/indexnow.yml` starts on Vercel's deploy event; it has to be
  started another way after the move.
