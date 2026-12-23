#!/usr/bin/env node
/**
 * Serve out/ the way Cloudflare's static hosting does: `_redirects`, `_headers`,
 * /page from page.html, 404.html for the rest, no Range requests except
 * through `_worker.js` on the paths in `_routes.json`. For checking a build here only.
 *   node scripts/serve-static.mjs [port]
 */
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from './range-worker.mjs';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'out');
const port = Number(process.argv[2] ?? 3230);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const redirects = new Map(readFileSync(join(out, '_redirects'), 'utf8').trim().split('\n').map((l) => { const [a, b, c] = l.split(' '); return [a, [b, Number(c)]]; }));
const headers = readFileSync(join(out, '_headers'), 'utf8').trim().split('\n\n').map((block) => {
  const [path, ...rows] = block.split('\n');
  const re = new RegExp(`^${path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/:\w+/g, '[^/]+')}$`);
  return [re, rows.map((r) => r.trim().split(/:\s*(.*)/s).slice(0, 2))];
});
const films = new Set(JSON.parse(readFileSync(join(out, '_routes.json'), 'utf8')).include);
const isFile = (p) => existsSync(p) && statSync(p).isFile();

createServer(async (req, res) => {
  if (films.has(req.url)) {
    const file = join(out, req.url);
    const ASSETS = { fetch: async () => new Response(readFileSync(file), { headers: { 'Content-Type': TYPES[extname(file)] } }) };
    const r = await worker.fetch(new Request(`http://x${req.url}`, { method: req.method, headers: req.headers.range ? { Range: req.headers.range } : {} }), { ASSETS });
    return res.writeHead(r.status, Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()));
  }
  const { pathname, search } = new URL(req.url, 'http://x');
  const path = decodeURIComponent(pathname);
  const go = redirects.get(path);
  if (go) return res.writeHead(go[1], { Location: go[0] + search }).end();
  const base = normalize(join(out, path));
  if (base !== out && !base.startsWith(out + sep) && base !== out + sep) return res.writeHead(400).end();
  if (path.length > 1 && path.endsWith('/') && isFile(`${base.slice(0, -1)}.html`)) return res.writeHead(307, { Location: path.slice(0, -1) + search }).end();
  if (path.endsWith('.html') && isFile(base)) return res.writeHead(307, { Location: (path.replace(/(^|\/)index\.html$|\.html$/, '$1') || '/') + search }).end();
  const hidden = ['/_redirects', '/_headers', '/_routes.json', '/_worker.js'].includes(path);
  let file = hidden ? undefined : [base, `${base}.html`, join(base, 'index.html')].find(isFile);
  const status = file ? 200 : 404;
  file ??= join(out, '404.html');
  const head = { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'public, max-age=0, must-revalidate' };
  if (status === 200) for (const [re, rows] of headers) if (re.test(path)) for (const [k, v] of rows) head[k] = v;
  const size = statSync(file).size;
  res.writeHead(status, { ...head, 'Content-Length': size });
  return req.method === 'HEAD' ? res.end() : createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`out/ on http://localhost:${port}`));
