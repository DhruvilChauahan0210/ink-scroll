/**
 * A small SVG path reader for build-time measuring: parses `d` (including the
 * packed arc flags Lucide writes, as in `a2 2 0 0 1 2-2` or `a1 1 0 011 1`),
 * and flattens every subpath into a polyline fine enough that its length is
 * right to well under 0.01 units.
 *
 * Returns subpaths: [{ points: [{x,y}], closed, straight }], where `straight`
 * says every segment of it was a line (so `points` are its true corners).
 */

const ARGS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
const STEPS = 128;

function tokenize(d) {
  const out = [];
  const re = /([MmLlHhVvCcSsQqTtAaZz])|([-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?)/g;
  let m;
  while ((m = re.exec(d))) out.push(m[1] ?? Number(m[2]));
  return out;
}

/** Arc flags may be packed: "011" is large=0, sweep=1, then the number 1. */
function tokenizeArcAware(d) {
  const tokens = [];
  const re = /([MmLlHhVvCcSsQqTtAaZz])|([-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?)|[\s,]+/g;
  let cmd = null;
  let argIndex = 0;
  let pos = 0;
  while (pos < d.length) {
    re.lastIndex = pos;
    const m = re.exec(d);
    if (!m || m.index !== pos) throw new Error(`Bad path data at ${pos}: ${d}`);
    pos = re.lastIndex;
    if (m[1]) {
      cmd = m[1].toLowerCase();
      argIndex = 0;
      tokens.push(m[1]);
      continue;
    }
    if (m[2] === undefined) continue; // separator
    let text = m[2];
    if (cmd === 'a') {
      const slot = argIndex % 7;
      if ((slot === 3 || slot === 4) && /^[01]/.test(text) && text.length > 1) {
        // A flag is one character; give the rest back to the reader.
        pos -= text.length - 1;
        text = text[0];
      }
    }
    tokens.push(Number(text));
    argIndex++;
  }
  return tokens;
}

function arcPoints(x0, y0, rx, ry, phiDeg, large, sweep, x1, y1) {
  // SVG implementation notes F.6.5 / F.6.6.
  if (rx === 0 || ry === 0 || (x0 === x1 && y0 === y1)) return [{ x: x1, y: y1 }];
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const phi = (phiDeg * Math.PI) / 180;
  const cos = Math.cos(phi), sin = Math.sin(phi);
  const dx = (x0 - x1) / 2, dy = (y0 - y1) / 2;
  const x1p = cos * dx + sin * dy, y1p = -sin * dx + cos * dy;
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) {
    rx *= Math.sqrt(lambda);
    ry *= Math.sqrt(lambda);
  }
  const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  const coef = (large !== sweep ? 1 : -1) * Math.sqrt(Math.max(0, num / den));
  const cxp = (coef * (rx * y1p)) / ry, cyp = (coef * -(ry * x1p)) / rx;
  const cx = cos * cxp - sin * cyp + (x0 + x1) / 2;
  const cy = sin * cxp + cos * cyp + (y0 + y1) / 2;
  const ang = (ux, uy, vx, vy) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    return a;
  };
  const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  else if (sweep && dt < 0) dt += 2 * Math.PI;
  const pts = [];
  for (let i = 1; i <= STEPS; i++) {
    const t = t1 + (dt * i) / STEPS;
    const ex = rx * Math.cos(t), ey = ry * Math.sin(t);
    pts.push({ x: cos * ex - sin * ey + cx, y: sin * ex + cos * ey + cy });
  }
  pts[pts.length - 1] = { x: x1, y: y1 };
  return pts;
}

function cubicPoints(p0, p1, p2, p3) {
  const pts = [];
  for (let i = 1; i <= STEPS; i++) {
    const t = i / STEPS, u = 1 - t;
    pts.push({
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
    });
  }
  return pts;
}

function quadPoints(p0, p1, p2) {
  const pts = [];
  for (let i = 1; i <= STEPS; i++) {
    const t = i / STEPS, u = 1 - t;
    pts.push({ x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y });
  }
  return pts;
}

export function flattenPath(d) {
  const tokens = tokenizeArcAware(d);
  const subpaths = [];
  let cur = null;
  let x = 0, y = 0, sx = 0, sy = 0;
  let lastCtrl = null; // for S/T reflection
  let lastCmd = '';
  let i = 0;
  let cmd = null;

  const begin = (nx, ny) => {
    cur = { points: [{ x: nx, y: ny }], closed: false, straight: true };
    subpaths.push(cur);
    sx = nx;
    sy = ny;
  };
  const lineTo = (nx, ny) => {
    if (!cur) begin(x, y);
    cur.points.push({ x: nx, y: ny });
  };
  const curveTo = (pts) => {
    if (!cur) begin(x, y);
    cur.straight = false;
    cur.points.push(...pts);
  };

  while (i < tokens.length) {
    if (typeof tokens[i] === 'string') cmd = tokens[i++];
    else if (cmd == null) throw new Error(`Path data starts with a number: ${d}`);
    const lower = cmd.toLowerCase();
    const rel = cmd !== cmd.toUpperCase();
    const n = ARGS[lower];
    if (lower === 'z') {
      if (cur) {
        cur.closed = true;
        if (cur.points.length && (x !== sx || y !== sy)) cur.points.push({ x: sx, y: sy });
      }
      x = sx;
      y = sy;
      cur = null;
      lastCtrl = null;
      lastCmd = 'z';
      continue;
    }
    const a = tokens.slice(i, i + n);
    if (a.length < n || a.some((v) => typeof v !== 'number')) throw new Error(`Malformed ${cmd} in ${d}`);
    i += n;
    const ox = rel ? x : 0, oy = rel ? y : 0;
    switch (lower) {
      case 'm':
        x = a[0] + ox;
        y = a[1] + oy;
        begin(x, y);
        cmd = rel ? 'l' : 'L'; // further pairs are line-tos
        lastCtrl = null;
        break;
      case 'l':
        x = a[0] + ox;
        y = a[1] + oy;
        lineTo(x, y);
        lastCtrl = null;
        break;
      case 'h':
        x = a[0] + (rel ? x : 0);
        lineTo(x, y);
        lastCtrl = null;
        break;
      case 'v':
        y = a[0] + (rel ? y : 0);
        lineTo(x, y);
        lastCtrl = null;
        break;
      case 'c': {
        const p1 = { x: a[0] + ox, y: a[1] + oy }, p2 = { x: a[2] + ox, y: a[3] + oy }, p3 = { x: a[4] + ox, y: a[5] + oy };
        curveTo(cubicPoints({ x, y }, p1, p2, p3));
        lastCtrl = p2;
        x = p3.x;
        y = p3.y;
        break;
      }
      case 's': {
        const p1 = lastCtrl && /[cs]/.test(lastCmd) ? { x: 2 * x - lastCtrl.x, y: 2 * y - lastCtrl.y } : { x, y };
        const p2 = { x: a[0] + ox, y: a[1] + oy }, p3 = { x: a[2] + ox, y: a[3] + oy };
        curveTo(cubicPoints({ x, y }, p1, p2, p3));
        lastCtrl = p2;
        x = p3.x;
        y = p3.y;
        break;
      }
      case 'q': {
        const p1 = { x: a[0] + ox, y: a[1] + oy }, p2 = { x: a[2] + ox, y: a[3] + oy };
        curveTo(quadPoints({ x, y }, p1, p2));
        lastCtrl = p1;
        x = p2.x;
        y = p2.y;
        break;
      }
      case 't': {
        const p1 = lastCtrl && /[qt]/.test(lastCmd) ? { x: 2 * x - lastCtrl.x, y: 2 * y - lastCtrl.y } : { x, y };
        const p2 = { x: a[0] + ox, y: a[1] + oy };
        curveTo(quadPoints({ x, y }, p1, p2));
        lastCtrl = p1;
        x = p2.x;
        y = p2.y;
        break;
      }
      case 'a': {
        const nx = a[5] + ox, ny = a[6] + oy;
        curveTo(arcPoints(x, y, a[0], a[1], a[2], a[3], a[4], nx, ny));
        x = nx;
        y = ny;
        lastCtrl = null;
        break;
      }
      default:
        throw new Error(`Unknown path command ${cmd}`);
    }
    lastCmd = lower;
  }
  return subpaths;
}

export { tokenize };
