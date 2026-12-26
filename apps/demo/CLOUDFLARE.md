# The copy of the site on Cloudflare

**Vercel is the site's home and its main address, `https://svg-scroll-draw.vercel.app`.**
Cloudflare Pages (`svg-scroll-draw.pages.dev`, live since 2026-12-23) is a copy that
stood in while Vercel had the account paused, and stays as a backup. The owner's rule
(2026-12-26): nothing that search engines read (the canonical address, the sitemap's
address, redirects, Search Console) moves to the copy without a question of its own.

## Build and look at it here

    npm run build:static --workspace=apps/demo
    node apps/demo/scripts/serve-static.mjs 3230

The build stops if `out/` would not fit the free plan (20,000 files, 25 MiB a
file, 2,000 redirects). On 2026-12-23 it was 14,692 files and 326 redirects.

## Going live

The owner wants it free (2026-12-23): Cloudflare Pages, at `svg-scroll-draw.pages.dev`.

1. The copy keeps Vercel's address in its pages. To change the main address, and only
   when the owner asks for that: `node apps/demo/scripts/set-site-url.mjs https://THE-ADDRESS`,
   then `npm run registry:build` and `npm run sitemap:dates` in `apps/demo`.
2. Push to `main`.
3. **Owner:** make a free Cloudflare account. No domain, no paid plan.
4. In Cloudflare: Workers & Pages → create → Pages → connect the GitHub repository:
   - project name: `svg-scroll-draw`
   - production branch: `main`
   - framework preset: none
   - build command: `npm run build:lib:lowmem && npm run build:icons && npm run build:static --workspace=apps/demo`
   - build output directory: `apps/demo/out`
   - environment variable: `NODE_VERSION` = `26.15.1` (the current LTS; raise it when a Node security release comes out)
5. When the address works, merge the branch to `main`.
6. Search Console and Bing keep the Vercel address as the site; nothing to submit for the copy.

## Vercel and Cloudflare side by side

The owner wants both to work from `main` at once (2026-12-23). They do, and
neither needs the other switched off:

- Vercel runs `npm run vercel-build` (the root `vercel.json`): the normal Next.js
  build, with its server, image resizing and hourly star count.
- Cloudflare runs `build:static`, the only thing that sets `STATIC_EXPORT=1`. It
  writes `out/`, which Vercel never reads. Never set that variable in Vercel.
- Redirects are one list for both: `src/data/redirects.mjs`.
- Both copies name `svg-scroll-draw.vercel.app` as the canonical address, so search
  engines count one site, not two copies, and the copy's visits do not compete with it.
- CI builds the Vercel version; Cloudflare builds its own on every push.

## What changes without a server

- Star count and npm figures are as fresh as the last build. For daily figures,
  add a deploy hook in Cloudflare and call it from a scheduled GitHub workflow.
- `next/image` sends the original webp files, not resized ones.
- Vercel Web Analytics counts only visits to the Vercel copy. Cloudflare Web Analytics is the free replacement.
- Cloudflare reports no deployment to GitHub, so `.github/workflows/indexnow.yml`
  also starts on a push to `main` and waits until `/build.txt` on the live site
  names that commit (`CF_PAGES_COMMIT_SHA`, `VERCEL_GIT_COMMIT_SHA` or git).
