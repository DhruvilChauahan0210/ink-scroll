/**
 * /icons/<name> is one template rendering 2,199 pages. The per-page crawls
 * (test-a11y: axe in Chromium, twice per page plus a light pass; test-seo)
 * would spend most of CI's time on them, so they check a sample: twelve icons
 * in a row, A–Z, around /icons/check. In a row, because each page links its
 * neighbours: every page of the sample is then linked from two others the
 * crawl saw, as test-seo requires. Pass --all-icons to check every one.
 */
const ICON_PAGE = /^\/icons\/[^/]+$/;

export function sampleIconPages(paths, all = process.argv.includes('--all-icons')) {
  if (all) return { pages: paths, skipped: () => false };
  const icons = paths.filter((p) => ICON_PAGE.test(p));
  const at = Math.max(0, icons.indexOf('/icons/check') - 4);
  const keep = new Set(icons.slice(at, at + 12));
  return {
    pages: paths.filter((p) => !ICON_PAGE.test(p) || keep.has(p)),
    /** A link target left out of the sample, so not fetched or counted. */
    skipped: (pathname) => ICON_PAGE.test(pathname) && !keep.has(pathname),
  };
}
