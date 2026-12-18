import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Bundle the fixtures from dist/ before any test runs (also when a server is reused). */
export default function globalSetup(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  execFileSync(process.execPath, [join(here, 'build-fixtures.mjs')], { stdio: 'inherit' });
}
