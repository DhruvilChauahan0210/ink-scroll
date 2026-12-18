/**
 * `npm run build`: plain tsup (every config in tsup.config.ts at once), run in
 * a process with a larger heap.
 *
 * tsup writes the declarations in a worker thread, one TypeScript program for
 * the main config's ~50 entries. With `scrollama` and `border` added (2.35.0)
 * that program outgrew Node's default heap: the worker died with
 * ERR_WORKER_OUT_OF_MEMORY in CI's `npm ci` (Node 22) and on a Windows laptop.
 * `--max-old-space-size` is a V8 flag, so the worker gets the same limit; the
 * package.json script passes it, because a running process cannot raise its
 * own heap.
 *
 * Same options and output as the `tsup` CLI: tsup's `build()` loads the config
 * file and builds each config in it.
 */
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { build } from 'tsup';

process.chdir(join(dirname(fileURLToPath(import.meta.url)), '..'));
await build({});
