#!/usr/bin/env node
/**
 * Tells the IndexNow search engines (Bing, Yandex, Seznam, Naver and the rest)
 * which pages changed, right after a production deploy.
 *
 * Why: on 2026-11-04 Search Console listed 35 of the site's pages as
 * "Discovered – not indexed": found in the sitemap, never crawled. IndexNow is
 * the push side of that for every engine but Google. One request names the
 * changed URLs; the engines fetch the key file below to check the site sent it.
 *
 * When: EXPECT_COMMIT names the commit that was pushed or deployed, and nothing
 * is sent before the live site's /build.txt names it, or one that came after
 * it. So it does not matter which host serves the site, or how long it builds.
 *
 * Which pages: every sitemap URL whose <lastmod> (the date of the last commit
 * behind the page, so a day, not a time) is on or after the day of the build
 * that was live before, and every one whose date differs from what the sitemap
 * said until then (a branch merged late brings older dates). A day with several
 * deploys sends that day's pages again; IndexNow takes updated URLs more than
 * once, and the list stays small.
 *
 *   node scripts/indexnow.mjs              # after a deploy (the workflow runs it)
 *   node scripts/indexnow.mjs --all        # every sitemap URL, once, to catch up
 *   node scripts/indexnow.mjs --dry-run    # print the request, send nothing
 *
 * It fails on what this repo controls (no key file, a key file the site does
 * not serve, a build that never goes live, an empty sitemap, a request IndexNow
 * calls malformed) and only warns when the engines refuse the site or are busy
 * (403, 429, 5xx).
 *
 * GITHUB_TOKEN and GITHUB_REPOSITORY (set in Actions) find the date of the build
 * before: the commit /build.txt named until then, else PREVIOUS_COMMIT, else
 * Vercel's previous deployment. Without them it falls back to the last day.
 * SITEMAP_URL and BUILD_URL read those two from somewhere else (a local
 * `next start`) to try it before a deploy; WAIT_MINUTES is how long it waits.
 */
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://svg-scroll-draw.vercel.app';
const KEY = 'cff7b1aad337fe3f2e7de7398f3b57b9';
const KEY_LOCATION = `${SITE}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

const args = new Set(process.argv.slice(2));
const ALL = args.has('--all');
const DRY = args.has('--dry-run');

const fail = (msg) => {
  console.error(`✗ indexnow: ${msg}`);
  process.exit(1);
};

// The key file ships with the site; a rename here without one there would send
// requests every engine rejects.
const here = dirname(fileURLToPath(import.meta.url));
if (!existsSync(join(here, '..', 'public', `${KEY}.txt`))) fail(`public/${KEY}.txt is missing`);

const { GITHUB_TOKEN: token, GITHUB_REPOSITORY: repo, EXPECT_COMMIT: expected } = process.env;
const sitemapUrl = process.env.SITEMAP_URL ?? `${SITE}/sitemap.xml`;
const buildUrl = process.env.BUILD_URL ?? `${SITE}/build.txt`;
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));

const github = async (path) => {
  if (!token || !repo) return null;
  const res = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' },
  }).catch(() => null);
  return res?.ok ? res.json() : null;
};

/** The commit the live site was built from; null while it does not say. */
async function liveCommit() {
  const res = await fetch(buildUrl, { cache: 'no-store' }).catch(() => null);
  const said = res?.ok ? (await res.text()).trim() : '';
  return /^[0-9a-f]{40}$/.test(said) ? said : null;
}

/** Every page the live sitemap names, with its date. */
async function readSitemap() {
  const xml = await (await fetch(sitemapUrl, { cache: 'no-store' })).text();
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, body]) => ({
    loc: /<loc>([^<]+)<\/loc>/.exec(body)?.[1]?.trim(),
    lastmod: /<lastmod>([^<]+)<\/lastmod>/.exec(body)?.[1]?.trim(),
  }));
}

/** Waits until the live site is built from the expected commit, or from one after it. */
async function untilLive() {
  const minutes = Number(process.env.WAIT_MINUTES ?? 25);
  const until = Date.now() + minutes * 60_000;
  let asked = null;
  for (;;) {
    const live = await liveCommit();
    if (live === expected) return;
    // Another push may have overtaken this one: then this commit never is the live one.
    if (live && live !== asked) {
      asked = live;
      if ((await github(`compare/${expected}...${live}`))?.status === 'ahead') return;
    }
    if (Date.now() > until) fail(`${SITE} is not built from ${expected.slice(0, 7)} after ${minutes} minutes (it says ${live?.slice(0, 7) ?? 'nothing'}); nothing was sent`);
    await sleep(20);
  }
}

/** The live key file must answer with the key, or the engines refuse the request. */
async function keyIsLive() {
  for (let i = 0; i < 6; i++) {
    const res = await fetch(KEY_LOCATION, { cache: 'no-store' }).catch(() => null);
    if (res?.ok && (await res.text()).trim() === KEY) return true;
    await sleep(10); // a deploy can take a moment to reach the edge
  }
  return false;
}

/** Day (00:00 UTC) of the build that was live before this one. */
async function previousDeployDay(was) {
  const day = (iso) => new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  const commit = was ?? process.env.PREVIOUS_COMMIT;
  if (commit) {
    const made = (await github(`commits/${commit}`))?.commit?.committer?.date;
    if (made) return day(made);
  } else {
    // [0] is the deploy that triggered this run; [1] the one before it.
    const list = await github('deployments?environment=Production&per_page=2');
    if (list?.[1]?.created_at) return day(list[1].created_at);
  }
  return new Date(Date.now() - 24 * 60 * 60 * 1000);
}

let was = null;
/** What the sitemap said before this build went live; null when it already was. */
let old = null;
if (expected) {
  const live = await liveCommit();
  if (live !== expected) {
    was = live;
    old = new Map((await readSitemap().catch(() => [])).map((e) => [e.loc, e.lastmod]));
    await untilLive();
  }
}
const entries = await readSitemap();
if (!entries.length) fail('the sitemap has no URLs');

const since = ALL ? null : await previousDeployDay(was);
const moved = (e) => old?.size > 0 && old.get(e.loc) !== e.lastmod;
const urlList = entries
  .filter((e) => e.loc?.startsWith(SITE))
  .filter((e) => ALL || (e.lastmod && new Date(e.lastmod) >= since) || moved(e))
  .map((e) => e.loc);

console.log(ALL
  ? `${urlList.length} of ${entries.length} sitemap URLs (--all)`
  : `${urlList.length} of ${entries.length} sitemap URLs changed on or after ${since.toISOString().slice(0, 10)}, or dated anew`);
if (!urlList.length) process.exit(0);

const body = { host: new URL(SITE).host, key: KEY, keyLocation: KEY_LOCATION, urlList };
if (DRY) {
  console.log(JSON.stringify(body, null, 2));
  process.exit(0);
}
if (!(await keyIsLive())) fail(`${KEY_LOCATION} does not answer with the key`);

const res = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body),
});
// 200: received. 202: received, the key is still being checked (first use).
// 400 and 422 say this request is wrong (its shape, or URLs off the host), so
// the run fails. Anything else is the engines' answer about the site: a 403
// (on 2026-11-06 Bing took two runs with 202, then refused the next two with
// "UserForbiddedToAccessSite", while the key file answered as above), a 429,
// a 5xx. No change here fixes those, so they warn instead of turning the
// deploy red.
if (res.status !== 200 && res.status !== 202) {
  const said = `IndexNow answered ${res.status}: ${(await res.text()).slice(0, 300)}`;
  if (res.status === 400 || res.status === 422) fail(said);
  const hint = res.status === 403
    ? ` The key file answers with the key, so the engine refused the site itself; adding the site to Bing Webmaster Tools and verifying it there is the first thing to try.`
    : '';
  console.warn(`⚠ indexnow: ${said}.${hint} None of the ${urlList.length} URL(s) were taken; a manual run with "all" sends every page again.`);
  if (process.env.GITHUB_ACTIONS) console.log(`::warning title=IndexNow refused the request::${said}.${hint}`);
  process.exit(0);
}
console.log(`✓ sent ${urlList.length} URL(s) to IndexNow (${res.status})`);
for (const u of urlList) console.log(`  ${u}`);
