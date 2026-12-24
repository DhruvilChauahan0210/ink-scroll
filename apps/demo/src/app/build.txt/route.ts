import { execFileSync } from 'node:child_process';

/**
 * The commit this copy of the site was built from, at /build.txt, written once
 * by the build. scripts/indexnow.mjs reads it to know that a push is live, on
 * whichever host it is; empty when nothing says which commit it was.
 */
export const dynamic = 'force-static';

function commit(): string {
  const { CF_PAGES_COMMIT_SHA, VERCEL_GIT_COMMIT_SHA } = process.env;
  if (CF_PAGES_COMMIT_SHA || VERCEL_GIT_COMMIT_SHA) return (CF_PAGES_COMMIT_SHA || VERCEL_GIT_COMMIT_SHA)!;
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

export function GET() {
  return new Response(`${commit()}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
