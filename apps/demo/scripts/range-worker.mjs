/**
 * Copied to out/_worker.js. Cloudflare Pages answers a Range request with the
 * whole file, and a browser cannot seek a film it cannot ask for in parts, so
 * scrollVideo stood still at 0s. `_routes.json` sends only the films here:
 * every other request stays a plain file, free and uncounted.
 */
const worker = {
  async fetch(request, env) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') ?? '');
    if (request.method !== 'GET' || !m || (!m[1] && !m[2])) {
      const r = await env.ASSETS.fetch(request);
      const headers = new Headers(r.headers);
      headers.set('Accept-Ranges', 'bytes');
      return new Response(r.body, { status: r.status, headers });
    }
    // Without the request's headers: a 304 here would have no bytes to cut.
    const whole = await env.ASSETS.fetch(new Request(request.url));
    if (whole.status !== 200) return whole;
    const body = await whole.arrayBuffer();
    const size = body.byteLength;
    const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    const headers = new Headers(whole.headers);
    headers.delete('Content-Length');
    headers.set('Accept-Ranges', 'bytes');
    if (start >= size || start > end) {
      headers.set('Content-Range', `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
    return new Response(body.slice(start, end + 1), { status: 206, headers });
  },
};
export default worker;
