import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { data, icon, slot } from './helpers';
import { readExportNames } from '../scripts/lib/lucide.mjs';
import { buildPlan, validateOverride } from '../scripts/lib/plan.mjs';
import { measure } from '../scripts/lib/geometry.mjs';
import overrides, { REVIEWED } from '../data/overrides.mjs';
import top200 from '../data/top-200.mjs';

const require = createRequire(import.meta.url);

describe('icon data pipeline', () => {
  it('generates every Lucide icon, pinned to the recorded version', async () => {
    const { icons, version } = await data();
    const staticNodes = require('lucide-static/icon-nodes.json');
    expect(version).toBe(require('../package.json').devDependencies['lucide-static']);
    expect(icons.map((i) => i.name).sort()).toEqual(Object.keys(staticNodes).sort());
    expect(icons.length).toBeGreaterThan(2000);
  });

  it("keeps Lucide's geometry element for element", async () => {
    const { icons } = await data();
    const staticNodes = require('lucide-static/icon-nodes.json');
    for (const i of icons) expect(i.node, i.name).toEqual(staticNodes[i.name]);
  });

  it("exports every name lucide-react exports for an icon, and only those", async () => {
    const { icons } = await data();
    const ours = new Set(icons.flatMap((i) => i.exports));
    const lucide = new Set([...readExportNames().values()].flat());
    expect([...ours].sort()).toEqual([...lucide].sort());
    // Spot checks of the names people import.
    for (const n of ['Check', 'CheckIcon', 'LucideCheck', 'X', 'ChevronDown', 'Edit', 'Home', 'Trash2', 'Loader2', 'AlertCircle']) {
      expect(ours.has(n), n).toBe(true);
    }
  });

  it('gives each icon a valid plan: one step per element, slots 0..n without gaps', async () => {
    const { icons } = await data();
    for (const i of icons) {
      const plan = i.plan!;
      expect(plan.length, i.name).toBe(i.node.length);
      const slots = [...new Set(plan.map((s) => s[0]))].sort((a, b) => a - b);
      expect(slots, i.name).toEqual(slots.map((_, k) => k));
      for (const s of plan) {
        expect(s[1], i.name).toBeGreaterThan(0);
        expect([undefined, 0, 1]).toContain(s[2]);
        if (s[3] != null) expect(s[3] >= 0 && s[3] < 1, i.name).toBe(true);
      }
    }
  });
});

describe('geometry', () => {
  it('measures lines, arcs with packed flags, and shapes', () => {
    expect(measure(['path', { d: 'M20 6 9 17l-5-5' }]).length).toBeCloseTo(16 * Math.SQRT2, 6);
    // A full circle as two arcs, written with Lucide's packed flags.
    expect(measure(['path', { d: 'M3 12a9 9 0 0118 0a9 9 0 01-18 0' }]).length).toBeCloseTo(2 * Math.PI * 9, 2);
    expect(measure(['circle', { cx: '12', cy: '12', r: '10' }]).length).toBeCloseTo(20 * Math.PI, 6);
    expect(measure(['rect', { x: '3', y: '3', width: '18', height: '18', rx: '2' }]).length).toBeCloseTo(4 * 14 + 4 * Math.PI, 4);
    expect(measure(['line', { x1: '0', y1: '0', x2: '3', y2: '4' }]).length).toBe(5);
    expect(measure(['polyline', { points: '0 0 3 4 3 10' }]).length).toBe(11);
    const dots = measure(['path', { d: 'M12 8h.01' }]);
    expect(dots.length).toBeCloseTo(0.01, 6);
  });
});

describe('draw-order rules', () => {
  it('a check draws from its short stroke', async () => {
    const check = await icon('check');
    expect(check.plan).toEqual([[0, 22.63, 1]]);
  });

  it('an arrow draws its shaft, into the head, then the head', async () => {
    // [shaft index, head index] in Lucide's element order.
    const arrows: Record<string, [number, number]> = {
      'arrow-right': [0, 1], 'arrow-left': [1, 0], 'arrow-up': [1, 0], 'arrow-down': [0, 1], 'arrow-up-right': [1, 0],
    };
    for (const [name, [shaft, head]] of Object.entries(arrows)) {
      const a = await icon(name);
      expect(slot(a, shaft), name).toBeLessThan(slot(a, head));
    }
    // arrow-left: Lucide writes the shaft M19 12H5 — already towards the head, so not reversed.
    const left = await icon('arrow-left');
    expect(left.plan![1]).toEqual([0, 14]);
    // arrow-up: Lucide writes M12 19V5, bottom to top, into the head: kept.
    const up = await icon('arrow-up');
    expect(up.plan![1]).toEqual([0, 14]);
  });

  it('two heads on one shaft draw together, after it', async () => {
    const m = await icon('move-horizontal');
    expect(m.plan!.map((s) => s[0])).toEqual([1, 0, 1]);
  });

  it('outlines first, then details, dots last', async () => {
    const info = await icon('info');
    expect(info.node.map(([t]) => t)).toEqual(['circle', 'path', 'path']);
    expect(info.plan!.map((s) => s[0])).toEqual([0, 1, 2]);
    expect(info.tiers).toEqual(['frame', 'detail', 'dot']);
    const house = await icon('house');
    // Lucide writes the door first; the outline draws first.
    expect(house.plan!.map((s) => s[0])).toEqual([1, 0]);
  });

  it('circles start at 12 o\'clock and run clockwise', async () => {
    const c = await icon('circle');
    expect(c.plan).toEqual([[0, 62.83, 0, 0.75]]);
  });

  it('rays draw clockwise from 12 o\'clock, outward', async () => {
    const sun = await icon('sun');
    // Lucide order: circle, N, S, NW, SE, W, E, SW, NE.
    expect(sun.plan!.map((s) => s[0])).toEqual([0, 1, 5, 8, 4, 7, 3, 6, 2]);
    // N, NW, W and NE are written from the outside in, so they are reversed.
    expect(sun.plan!.filter((s) => s[2] === 1).map((s) => s[0]).sort()).toEqual([1, 2, 7, 8]);
  });

  it('open strokes draw left to right, or top to bottom', async () => {
    const menu = await icon('menu');
    expect(menu.plan).toEqual([[0, 16], [1, 16], [2, 16]]);
    const chevronLeft = await icon('chevron-left'); // m15 18-6-6 6-6: written bottom-up
    expect(chevronLeft.plan![0][2]).toBe(1);
  });
});

describe('the hand-tuned top 200', () => {
  it('names 200 distinct Lucide icons', async () => {
    const { icons } = await data();
    const by = new Map<string, string>();
    for (const i of icons) {
      by.set(i.name, i.name);
      for (const a of i.aliases) if (!by.has(a)) by.set(a, i.name);
    }
    expect(top200.length).toBe(200);
    const canon = top200.map((n: string) => by.get(n));
    expect(canon.filter((c: string | undefined) => !c)).toEqual([]);
    expect(new Set(canon).size).toBe(200);
  });

  it('has every one reviewed: overridden or listed as right by the auto rules', async () => {
    const { icons } = await data();
    const top = icons.filter((i) => i.top).map((i) => i.name).sort();
    // An override may be for an icon outside the top 200 too.
    const reviewed = [...Object.keys(overrides).filter((n) => top.includes(n)), ...REVIEWED].sort();
    expect(reviewed).toEqual(top);
  });

  it('applies the overrides', async () => {
    const x = await icon('x');
    expect(x.plan!.map((s) => s[0])).toEqual([1, 0]);
    const trophy = await icon('trophy');
    expect(trophy.plan!.map((s) => s[0])).toEqual([2, 2, 1, 3, 0, 1]);
    // The slash comes last, outside the top 200 too.
    const off = await icon('laptop-minimal-off');
    expect(off.plan!.map((s) => s[0])).toEqual([1, 0, 3, 2]);
  });

  it('rejects a broken override with the icon name', () => {
    const node = [['path', { d: 'M0 0h1' }], ['path', { d: 'M0 1h1' }]] as [string, Record<string, string>][];
    expect(() => validateOverride('demo', node, { order: [0] })).toThrow(/demo.*exactly once/);
    expect(() => validateOverride('demo', node, { order: [0, 1], reverse: [2] })).toThrow(/out of range/);
    expect(() => validateOverride('demo', node, { start: { 0: 1 } })).toThrow(/\[0, 1\)/);
    expect(() => validateOverride('demo', node, { colour: 1 } as never)).toThrow(/unknown key/);
    expect(buildPlan('demo', node, { order: [[0, 1]] }).steps.map((s: number[]) => s[0])).toEqual([0, 0]);
  });
});

describe('licence', () => {
  it("ships Lucide's ISC notice", () => {
    const notice = readFileSync(join(__dirname, '../LICENSE-LUCIDE'), 'utf8');
    expect(notice).toMatch(/ISC License/);
    expect(notice).toMatch(/Lucide Icons and Contributors/);
    expect(notice).toMatch(/Cole Bemis/); // Feather, MIT, for the icons Lucide derived from it
    expect(notice).toMatch(/not affiliated/);
  });
});
