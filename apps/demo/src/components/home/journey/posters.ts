/**
 * What is painted on the hoardings: four posters, each the thing it advertises
 * drawing itself. Laid out in metres from a board's lower left corner and drawn
 * point by point in the scene, so they lean away with the board they are on.
 */

import type { Brush } from './solid';
import { DEG, face, legible, lerp, plane, soft, trace, type Ink, type Letter, type P2, type P3 } from './stage';

export type Facts = { examples: number; tools: number; icons: number; morphs: number };
export type Sheet = { x: number; y: number; z: number; wide: number; high: number };
/** Seconds, for whatever moves on them. */
export const posters = { time: 0, cards: false };

/** Lettering on any plane that is turned to you: from `o`, along `right`. */
export function say({ pen, v, w, opacity, k }: Brush, text: string, o: P3, size: number, ink: Letter = 'word', to: { right?: P3; up?: P3; anchor?: 'start' | 'middle' | 'end'; dim?: number } = {}) {
  if (size * k < 5) return;
  const { right = [1, 0, 0], up = [0, 1, 0], anchor = 'middle' } = to;
  // Type is set flat, so it is fitted to where its two ends really are: near
  // letters large and far ones small would otherwise run it off its board.
  const em = text.length * (ink === 'mono' || ink === 'note' ? 0.6 : 0.53);
  const from = { start: 0, middle: -0.5, end: -1 }[anchor];
  const spot = (q: number) => w.pt([0, 1, 2].map((i) => o[i] + right[i] * (from + q) * em * size) as P3);
  const there = legible(v, spot(0.5), w.dir(right), (em * size) / 2);
  if (!there) return;
  const [a, m, b] = [0, 0.5, 1].map((q) => plane(v, spot(q), w.dir(right), w.dir(up), size));
  if (!a || !b || !m || m[0] * m[3] - m[1] * m[2] <= 0) return;
  const run = [(b[4] - a[4]) / em / 100, (b[5] - a[5]) / em / 100];
  const q = (-from - 0.5) * em * 100;
  pen.word(text, [run[0], run[1], m[2], m[3], (a[4] + b[4]) / 2 + run[0] * q, (a[5] + b[5]) / 2 + run[1] * q], ink, opacity * (to.dim ?? 1) * there, anchor as 'start');
}

const points = (s: string): P2[] => { const n = s.split(' ').map((q) => +q / 10); return n.flatMap((x, i): P2[] => (i % 2 ? [] : [[x, n[i + 1]]])); };
/** From the icon package itself, as points on its 24-unit square: '|' lifts the pen. */
const ICONS = [
  '150 210 150 128 147 123 139 120 99 120 91 125 90 210|30 100 32 92 37 85 107 25 118 20 130 23 204 86 208 92 210 100 210 190 207 200 201 207 191 210 50 210 40 208 33 201 30 191 30 100',
  '140 40 147 41 154 45 164 62 170 68 178 70 205 71 212 74 218 81 220 90 220 180 216 192 208 198 200 200 40 200 28 196 22 188 20 180 20 88 24 78 35 71 62 70 70 68 76 62 85 47 94 41 140 40|150 130 148 141 141 151 131 158 120 160 108 158 98 151 92 142 90 131 92 120 98 109 108 102 120 100 131 102 141 109 148 119 150 130',
  '103 210 109 217 120 220 131 217 137 210|33 153 30 159 31 164 34 168 40 170 200 170 207 167 210 161 208 154 194 138 186 122 181 102 179 67 171 49 162 37 150 28 138 23 123 20 108 21 94 26 81 34 70 46 61 68 59 102 54 122 46 138 33 153',
  '80 20 80 50|160 20 160 50|50 30 192 30 199 32 205 37 209 43 210 50 210 190 208 199 203 205 197 209 190 210 50 210 41 208 35 203 31 197 30 190 30 48 32 41 37 35 43 31 50 30|30 90 210 90',
  '120 150 120 200 145 192 157 184 163 172 165 154 160 130|45 165 33 183 25 215 46 211 63 204 73 197 79 188 79 174 71 164 57 160 45 165|90 120 100 97 114 75 127 59 142 46 160 35 180 26 201 21 220 21 217 50 207 78 190 103 169 124 146 138 121 150 90 120|90 120 40 120 49 94 58 82 69 76 87 76 110 81',
  '200 100 198 115 194 129 178 160 147 199 126 218 120 220 114 218 92 197 62 160 46 129 41 115 40 100 42 83 46 69 53 56 64 43 77 33 90 26 104 22 121 20 137 22 152 27 165 34 177 44 188 57 194 71 199 85 200 100|150 100 148 111 141 121 131 128 120 130 108 128 98 121 92 110 90 99 92 88 98 79 108 72 120 70 131 72 141 79 148 89 150 100',
  '20 210 116 114|75 155 100 181 100 189 95 195 76 214 69 216 63 213 40 190|210 75 206 96 194 113 177 125 155 130 134 126 116 114 104 97 100 74 104 53 116 36 134 24 155 20 177 25 194 37 206 54 210 75',
  '30 140 63 140 70 142 76 148 80 159 80 190 76 203 65 209 48 210 39 206 31 197 30 191 30 119 33 98 45 71 65 49 91 35 119 30 149 35 174 48 194 69 207 96 210 118 210 191 209 197 201 206 192 210 175 209 164 203 160 190 160 159 164 148 170 142 177 140 210 140',
  '220 70 130 127 121 130 110 127 20 70|40 40 200 40 207 41 213 45 218 51 220 60 220 180 219 187 215 193 209 198 200 200 40 200 33 199 27 195 22 189 20 182 20 58 22 51 27 45 33 41 40 40',
  '50 110 190 110 200 113 207 120 210 128 210 200 207 210 200 217 190 220 50 220 40 217 33 210 30 202 30 128 32 121 37 115 43 111 50 110|70 110 70 65 76 46 84 36 94 27 106 22 119 20 132 22 145 26 155 34 163 45 170 65 170 110',
  '100 20 100 40|140 20 140 40|160 80 166 82 170 89 170 173 165 188 154 202 143 208 134 210 62 209 51 205 41 197 33 186 30 175 30 88 33 83 39 80 181 80 192 82 201 86 212 96 218 108 220 123 217 136 210 147 198 156 187 159 170 160|60 20 60 40',
  '212 68 217 60 220 50 218 39 214 30 205 23 195 20 183 21 175 26 37 163 20 214 21 218 26 220 76 203 212 68|150 50 190 90',
  '210 210 167 167|190 110 188 126 184 141 177 154 167 166 156 176 141 184 126 188 110 190 94 188 79 184 64 176 53 166 43 154 36 141 32 126 30 110 32 94 36 79 44 64 54 53 66 43 79 36 94 32 110 30 126 32 141 36 154 43 166 53 176 64 184 79 188 94 190 110',
  '120 70 120 210|200 110 200 193 198 199 192 206 180 210 60 210 48 206 42 199 40 192 40 110|75 70 65 68 57 62 52 54 50 44 52 35 58 27 66 22 76 20 90 24 103 34 113 50 120 70 129 45 143 29 159 21 169 20 177 23 183 28 188 35 190 43 189 51 186 59 180 65 173 69 165 70|40 70 202 70 207 73 210 77 210 103 207 107 200 110 38 110 33 107 30 103 30 79 33 73 40 70',
  '120 60 120 220|190 130 209 120 210 124 204 153 188 179 174 192 158 202 141 208 121 210 101 208 84 202 68 193 53 180 37 155 30 126 31 120 50 130|90 110 150 110|140 40 139 47 135 53 129 58 120 60 111 58 105 53 101 47 100 40 102 31 107 25 113 21 120 20 129 22 135 27 139 33 140 40',
  '120 130 120 200 122 209 132 218 145 219 156 212 160 200|120 20 120 40|210 130 217 127 220 118 210 93 195 73 180 60 163 50 146 43 126 40 108 41 90 44 73 51 58 61 44 73 33 88 25 104 20 120 23 127 29 130 210 130',
  '140 180 140 60 138 51 131 43 124 40 67 40 32 41 24 49 20 58 20 172 27 179 50 180|150 180 90 180|190 180 212 180 218 176 220 169 219 130 181 82 175 80 140 80|190 180 189 187 185 193 179 198 170 200 163 199 157 195 152 189 150 180 151 173 155 167 161 162 170 160 177 161 183 165 188 171 190 180|90 180 88 189 83 195 77 199 70 200 63 199 57 195 52 189 50 180 51 173 55 167 61 162 70 160 77 161 83 165 88 171 90 180',
  '220 120 218 139 212 159 202 177 191 191 176 203 159 212 141 218 121 220 102 218 82 213 64 203 50 191 38 177 28 160 22 140 20 121 22 101 28 82 37 64 49 50 63 38 81 28 100 22 120 20 139 22 159 28 176 37 191 49 202 63 212 81 218 101 220 120|162 78 144 133 140 140 133 144 78 162 96 107 100 100 107 96 162 78',
  '160 120 157 134 149 148 136 157 120 160 105 157 92 148 83 135 80 119 83 105 92 92 105 83 120 80 136 83 149 92 157 106 160 120|120 20 120 40|120 200 120 220|49 49 63 63|177 177 191 191|20 120 40 120|200 120 220 120|63 177 49 191|191 49 177 63',
  '100 147 99 174 94 179 80 183 73 189 70 199 70 220|140 147 141 174 146 179 160 183 167 189 170 199 170 220|179 100 199 100 208 96 217 87 220 75 220 49 217 43 211 40 180 40|40 220 200 220|60 90 62 105 67 119 76 131 89 141 103 147 117 150 134 148 148 143 167 127 178 105 180 90 179 25 171 20 71 20 65 22 60 30 60 90|61 100 41 100 32 96 23 87 20 75 20 49 23 43 29 40 60 40',
  '20 20 34 20 41 27 69 172 71 177 78 180 180 180|46 50 211 50 217 52 220 58 209 126 205 133 199 138 191 140 63 140|200 200 199 207 195 213 189 218 180 220 173 219 167 215 162 209 160 200 161 193 165 187 171 182 180 180 187 181 193 185 198 191 200 200|100 200 98 209 93 215 87 219 80 220 73 219 67 215 62 209 60 200 61 193 65 187 71 182 80 180 87 181 93 185 98 191 100 200',
  '120 200 120 200|20 88 43 71 66 60 92 53 120 50 148 53 174 60 197 71 220 88|50 129 65 116 81 108 100 102 120 100 140 102 159 108 175 116 190 129|85 164 100 154 119 150 139 154 155 164',
  '150 140 156 126 171 109 177 97 180 82 178 66 170 48 157 33 140 23 120 20 100 23 83 33 70 47 62 66 60 82 63 97 69 108 84 126 90 140|90 180 150 180|100 220 140 220',
  '110 200 138 196 164 184 186 165 201 141 209 112 209 77 199 27 195 22 191 20 184 22 168 38 150 49 131 55 91 62 76 69 59 82 46 101 41 117 40 135 44 153 51 168 62 181 76 192 92 198 110 200|20 210 25 189 37 172 47 166 86 148 110 130',
].map((s) => s.split('|').map(points));
/** Outlines of 64 points each, all the same way round from the top: any one is a few steps from the next. */
const OUTLINES = [
  '124 22 129 32 134 41 138 51 143 60 148 70 155 78 165 81 175 83 186 85 196 86 207 88 217 90 218 99 210 106 202 114 195 121 187 128 180 136 175 146 175 156 177 167 179 177 181 188 183 198 183 209 173 209 164 204 154 199 145 194 135 189 126 184 115 184 106 188 96 193 87 198 77 203 68 208 58 209 57 199 59 189 61 178 63 168 64 157 65 147 61 137 54 129 46 122 38 114 31 107 23 99 22 90 32 88 42 86 53 85 64 83 74 82 84 78 92 71 96 61 101 52 106 42 111 33 115 23',
  '121 60 128 54 136 48 144 44 152 41 162 40 171 40 180 42 188 45 196 50 204 56 210 63 214 70 218 79 220 88 220 97 219 106 216 115 212 123 207 131 201 138 195 145 188 152 182 158 175 164 168 171 162 177 155 184 149 190 142 197 135 203 128 208 119 210 110 207 103 201 96 195 90 189 83 182 77 176 70 169 63 163 57 157 50 150 44 143 38 137 32 129 27 121 23 113 21 104 20 95 21 86 23 77 27 68 32 61 38 54 46 49 54 44 63 41 72 40 81 40 90 42 99 45 106 50 114 56',
  '120 33 117 42 113 50 111 59 110 69 111 78 113 87 116 96 121 104 126 111 133 117 141 123 150 126 159 129 168 130 177 130 186 128 195 124 203 120 210 125 209 134 207 143 204 152 200 161 196 169 190 176 184 183 177 190 170 195 161 200 153 204 144 207 135 209 126 210 116 210 107 209 98 207 89 205 80 201 72 196 65 191 58 185 51 178 46 171 41 163 37 154 34 145 31 136 30 127 30 118 31 108 32 99 35 90 39 82 43 73 48 66 54 59 61 52 68 46 76 41 85 37 93 34 102 32 112 30',
  '121 57 129 62 136 67 142 73 147 80 152 87 155 95 161 100 169 100 178 100 186 101 195 104 202 109 208 115 213 122 217 129 219 138 220 146 219 155 216 163 212 171 206 177 200 183 192 187 184 189 175 190 166 190 158 190 149 190 140 190 132 190 123 190 114 190 106 190 97 190 88 190 80 189 71 187 63 185 55 181 48 176 42 171 36 164 31 157 27 150 23 142 21 133 20 125 20 116 21 107 23 99 26 91 30 83 35 76 41 70 48 64 55 59 63 56 71 53 79 51 88 50 97 50 105 52 114 54',
  '122 37 129 30 136 23 145 20 154 23 159 31 159 40 156 49 153 58 149 67 146 76 143 86 140 95 147 100 156 100 166 100 176 100 185 100 194 103 199 111 199 120 193 128 186 135 179 142 173 149 166 155 159 162 152 169 145 176 138 183 132 190 125 196 118 203 111 210 104 217 95 220 86 217 81 209 81 200 84 191 87 182 91 173 94 164 97 154 100 145 93 140 84 140 74 140 65 140 55 140 46 137 41 129 41 120 47 112 54 105 61 98 67 91 74 85 81 78 88 71 95 64 101 57 108 50 115 44',
  '120 30 122 38 124 45 127 52 131 60 135 66 139 73 144 79 149 85 155 91 161 96 167 101 172 107 177 113 182 119 185 126 188 134 189 142 190 149 190 157 188 165 186 173 183 180 179 187 175 193 170 199 164 205 157 209 151 213 143 216 136 218 128 220 120 220 112 220 104 218 97 216 89 213 83 209 76 205 70 199 65 193 61 187 57 180 54 173 52 165 50 157 50 149 51 142 52 134 55 126 58 119 63 113 68 107 73 101 79 96 85 91 91 85 96 79 101 73 105 66 109 60 113 52 116 45 118 38',
].map(points);

/** The first part of a drawing of several lines, by its length. */
const drawn = (runs: P2[][], share: number): P2[][] => {
  if (share >= 1) return runs;
  const long = (r: P2[]) => r.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - r[i][0], p[1] - r[i][1]), 0);
  let left = runs.reduce((s, r) => s + long(r), 0) * share;
  const out: P2[][] = [];
  for (const r of runs) {
    if (left <= 0) break;
    const run: P2[] = [r[0]];
    for (let i = 1; i < r.length && left > 0; i++) {
      const l = Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]);
      const t = Math.min(1, left / (l || 1));
      run.push([lerp(r[i - 1][0], r[i][0], t), lerp(r[i - 1][1], r[i][1], t)]);
      left -= l;
    }
    out.push(run);
  }
  return out;
};
const arc = (x: number, y: number, r: number, a: number, b: number, n = 14): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const t = lerp(a, b, i / n) * DEG; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
const rect = (x: number, y: number, w: number, h: number): P2[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
const curve = ([a, b, c, d]: P2[], n = 18): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const [t, u] = [i / n, 1 - i / n]; return [0, 1].map((k) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]) as P2; });

/** The six drawings of the first chapter, small: on a card 2 wide and 1.9 high. */
const CARDS: P2[][][] = [
  // A signature.
  [[...curve([[0.25, 0.75], [0.5, 1.3], [0.72, 1.75], [0.7, 1.2]]), ...curve([[0.7, 1.2], [0.68, 0.7], [0.55, 0.4], [0.78, 0.75]]), ...curve([[0.78, 0.75], [0.95, 1.1], [1.02, 1.05], [0.98, 0.8]], 8), ...curve([[0.98, 0.8], [1.0, 0.6], [1.12, 0.95], [1.2, 1.0]], 8), ...curve([[1.2, 1.0], [1.3, 0.6], [1.35, 0.7], [1.42, 0.95]], 8), ...curve([[1.42, 0.95], [1.5, 0.6], [1.6, 0.8], [1.82, 0.9]], 8)], [[0.3, 0.5], [1.75, 0.55]]],
  // A route across town.
  [[[0.2, 0.55], [1.8, 0.85]], [[0.2, 1.15], [1.8, 1.45]], [[0.6, 0.25], [0.45, 1.65]], [[1.35, 0.25], [1.2, 1.7]], [[0.5, 0.6], [0.44, 1.18], [1.26, 1.34], [1.32, 0.76], [1.62, 0.82]], arc(1.62, 0.92, 0.1, -90, 270, 10)],
  // A chart.
  [[[0.28, 1.65], [0.28, 0.35], [1.8, 0.35]], [[0.28, 0.78], [1.8, 0.78]], [[0.28, 1.2], [1.8, 1.2]], [[0.35, 0.5], [0.62, 0.7], [0.88, 0.62], [1.15, 1.02], [1.42, 1.1], [1.75, 1.55]], arc(1.75, 1.55, 0.05, 0, 360, 8)],
  // Headphones.
  [arc(1, 0.95, 0.62, -14, 194, 20), arc(1, 0.95, 0.52, -8, 188, 18), [[0.32, 0.9], [0.32, 0.45], [0.55, 0.38], [0.6, 0.86], [0.42, 0.95], [0.32, 0.9]], [[1.68, 0.9], [1.68, 0.45], [1.45, 0.38], [1.4, 0.86], [1.58, 0.95], [1.68, 0.9]]],
  // A mark.
  [arc(1, 1.0, 0.62, 90, 450, 24), [...arc(1, 1.2, 0.2, 30, 270, 10), ...arc(1, 0.8, 0.2, 90, -150, 10)]],
  // A flow.
  [rect(0.2, 0.85, 0.42, 0.28), rect(0.85, 1.25, 0.42, 0.28), rect(0.85, 0.45, 0.42, 0.28), rect(1.45, 0.85, 0.4, 0.28), [[0.62, 0.99], [0.74, 0.99], [0.74, 1.39], [0.85, 1.39]], [[0.74, 0.99], [0.74, 0.59], [0.85, 0.59]], [[1.27, 1.39], [1.36, 1.39], [1.36, 0.99], [1.45, 0.99]], [[1.27, 0.59], [1.36, 0.59], [1.36, 0.99]]],
];

export function poster(i: 0 | 1 | 2 | 3, b: Brush, at: Sheet, facts: Facts) {
  if (b.eye[2] <= at.z) return;
  const { pen, v, w, opacity, k } = b;
  const t = posters.time;
  const [ox, oy, z] = [at.x - at.wide / 2, at.y - at.high / 2, at.z + 0.004];
  const p = ([x, y]: P2) => w.pt([ox + x, oy + y, z]);
  const ink = (runs: P2[][], how: Ink) => { if (runs.length) pen.path(runs.map((r) => trace(v, r.map(p))).join(''), how, opacity); };
  const tint = (shape: P2[], how: Ink) => pen.path(face(v, shape.map(p)), how, opacity);
  const text = (s: string, x: number, y: number, size: number, how: Letter = 'word', anchor: 'start' | 'middle' = 'start') => say(b, s, [ox + x, oy + y, z], size, how, { anchor });
  /** The number as big as it goes, what it counts, and one line. */
  const title = (x: number, n: string, what: string, line: string, big: number) => {
    text(`0${i + 1} / ${['examples', 'tools', 'icons', 'morphs'][i]}`, x + 0.04, 4.5, 0.25, 'mono');
    text(n, x - big * 0.05, 2.38, big);
    text(what, x, 1.3, 1.12);
    text(line, x + 0.03, 0.62, 0.36, 'mono');
  };
  tint(rect(0, 0, at.wide, at.high).slice(0, 4), 'page');
  ink([rect(0.2, 0.2, at.wide - 0.4, at.high - 0.4)], 'thin');

  if (i === 0) {
    title(0.62, String(facts.examples), 'examples', 'Copy, paste, draw.', 2.75);
    // One of them is always being drawn.
    const on = Math.floor(t / 2.6) % 6;
    const cards: P2[][] = [];
    const lines: P2[][] = [];
    let now: P2[][] = [];
    CARDS.forEach((runs, n) => {
      const [x, y] = [6.02 + (n % 3) * 2.15, n < 3 ? 2.7 : 0.55];
      const put = runs.map((r) => r.map(([a, c]): P2 => [x + a, y + c]));
      tint(rect(x, y, 2, 1.98).slice(0, 4), 'dark');
      cards.push(rect(x, y, 2, 1.98));
      if (n === on) now = drawn(put, 0.12 + soft(Math.min(1, (t % 2.6) / 1.9)) * 0.88); else lines.push(...put);
    });
    ink(cards, 'thin');
    ink(lines, 'detail');
    ink(now, 'red');
  } else if (i === 1) {
    title(7.62, String(facts.tools), 'free tools', 'Edit. Preview. Copy.', 2.75);
    // A path on its grid, a handle under the cursor.
    const [x0, y0, x1, y1] = [0.55, 1.45, 7.0, 4.65];
    tint(rect(x0, y0, x1 - x0, y1 - y0).slice(0, 4), 'dark');
    const grid: P2[][] = [];
    for (let x = x0 + 0.645; x < x1 - 0.1; x += 0.645) grid.push([[x, y0], [x, y1]]);
    for (let y = y0 + 0.64; y < y1 - 0.1; y += 0.64) grid.push([[x0, y], [x1, y]]);
    ink([...grid, rect(x0, y0, x1 - x0, y1 - y0)], 'thin');
    const pull: P2 = [Math.sin(t * 0.9) * 0.34, Math.cos(t * 0.7) * 0.26];
    const [A, M, B]: P2[] = [[1.1, 2.0], [3.75, 3.35], [6.45, 2.55]];
    const H: P2 = [1.35 + pull[0], 1.02 + pull[1]];
    const [a1, m0, m1, b0]: P2[] = [[1.5, 3.9], [M[0] - H[0], M[1] - H[1] * 0.9], [M[0] + H[0], M[1] + H[1] * 0.9], [6.3, 1.75]];
    ink([[A, a1], [m0, m1], [b0, B]], 'detail');
    ink([[...curve([A, a1, m0, M], 22), ...curve([M, m1, b0, B], 22)]], 'heavy');
    const knob = (q: P2, r: number) => { tint(arc(q[0], q[1], r, 0, 360, 10), 'page'); return arc(q[0], q[1], r, 0, 360, 10); };
    const node = (q: P2) => { const s = rect(q[0] - 0.12, q[1] - 0.12, 0.24, 0.24); tint(s, 'lit'); return s; };
    ink([knob(a1, 0.1), knob(m0, 0.1), knob(m1, 0.1), knob(b0, 0.1), node(A), node(M), node(B)], 'detail');
    const arrow = ([[0, 0], [0.02, -0.62], [0.17, -0.48], [0.29, -0.74], [0.4, -0.69], [0.28, -0.44], [0.47, -0.42]] as P2[]).map(([x, y]): P2 => [m1[0] + 0.03 + x, m1[1] - 0.03 + y]);
    tint(arrow, 'lit');
    ink([[...arrow, arrow[0]]], 'detail');
    // Its three sliders.
    ['stagger', 'speed', 'easing'].forEach((name, n) => {
      const x = x0 + n * 2.2;
      const s = 0.5 + 0.34 * Math.sin(t * (0.5 + n * 0.17) + n * 2);
      text(name, x, 1.0, 0.25, 'mono');
      ink([[[x, 0.66], [x + 1.95, 0.66]]], 'thin');
      ink([[[x, 0.66], [x + 1.95 * s, 0.66]], knob([x + 1.95 * s, 0.66], 0.12)], 'detail');
    });
  } else if (i === 2) {
    title(0.62, facts.icons.toLocaleString('en-US'), 'icons', 'They draw themselves.', 2.05);
    const on = Math.floor(t / 1.6) * 7 % 24;
    const lines: P2[][] = [];
    const cards: P2[][] = [];
    let now: P2[][] = [];
    ICONS.forEach((runs, n) => {
      const [x, y] = [6.02 + (n % 6) * 1.07, 3.66 - Math.floor(n / 6) * 1.04];
      const put = runs.map((r) => r.map(([a, c]): P2 => [x + 0.13 + (a / 24) * 0.72, y + 0.13 + (1 - c / 24) * 0.72]));
      tint(rect(x, y, 0.98, 0.96).slice(0, 4), n === on ? 'side' : 'dark');
      cards.push(rect(x, y, 0.98, 0.96));
      if (n === on) now = drawn(put, 0.1 + 0.9 * soft(Math.min(1, (t % 1.6) / 1.2))); else lines.push(...put);
    });
    if (k > 9) ink(cards, 'thin');
    ink(lines, 'detail');
    ink(now, 'red');
  } else {
    title(7.3, String(facts.morphs), 'morphs', 'One icon into another.', 2.6);
    // One outline, always on its way to the next.
    const n = OUTLINES.length;
    const beat = 2.2;
    const [from, share] = [Math.floor(t / beat) % n, soft(Math.min(1, ((t % beat) / beat) * 1.35))];
    const mix = (a: P2[], c: P2[], s: number, x: number, y: number, size: number): P2[] => a.map((q, m): P2 => [x + ((lerp(q[0], c[m][0], s) - 12) / 24) * size, y - ((lerp(q[1], c[m][1], s) - 12) / 24) * size]);
    const [a, c] = [OUTLINES[from], OUTLINES[(from + 1) % n]];
    const loop = (r: P2[]) => [...r, r[0]];
    const [cx, cy] = [3.55, 3.05];
    ink([rect(cx - 1.9, cy - 1.65, 3.8, 3.3), [[cx - 1.9, cy], [cx + 1.9, cy]], [[cx, cy - 1.65], [cx, cy + 1.65]], arc(cx, cy, 1.5, 0, 360, 36)], 'thin');
    ink([loop(mix(a, c, 0, cx, cy, 3.3))], 'thin');
    const now = mix(a, c, share, cx, cy, 3.3);
    tint(now, 'side');
    ink([loop(now)], 'heavy');
    if (k > 9) ink([now.filter((_, m) => m % 8 === 0)].flatMap((r) => r.map((q) => arc(q[0], q[1], 0.05, 0, 360, 6))), 'detail');
    // And the steps between, as a strip.
    const strip = Array.from({ length: 6 }, (_, m) => m / 5);
    ink(strip.map((s, m) => loop(mix(a, c, s, 1.1 + m * 0.98, 0.82, 0.78))), 'detail');
    const mark = 0.75 + share * 4.9;
    ink([[[0.75, 0.33], [mark, 0.33]]], 'red');
  }
}

export type Talk = { big: string; small: string; note?: string; still?: boolean };
/** Two lines and a red rule, for a board that only has to say one thing: any shape of sheet. */
export function talk(brush: Brush, at: Sheet, { big, small, note, still }: Talk) {
  const { pen, v, w, eye, opacity, k } = brush;
  if (eye[2] <= at.z) return;
  const z = at.z + 0.01;
  const [l, r, t, b] = [at.x - at.wide / 2, at.x + at.wide / 2, at.y + at.high / 2, at.y - at.high / 2];
  const edge = at.wide * 0.075;
  const room = at.wide - edge * 2;
  const [head, line, foot] = [Math.min(at.high * 0.4, room / (big.length * 0.54)), Math.min(at.high * 0.2, room / (small.length * 0.54)), Math.min(at.high * 0.062, room / ((note?.length || 1) * 0.61))];
  const p = (x: number, y: number) => w.pt([x, y, z]);
  if (k > 4) pen.path(trace(v, [p(l + 0.3, b + 0.3), p(r - 0.3, b + 0.3), p(r - 0.3, t - 0.3), p(l + 0.3, t - 0.3)], true), 'thin', opacity);
  // Set as one block, a little above the middle.
  const tall = head * 0.72 + line * 1.15 + at.high * 0.1 + (note ? foot * 1.9 : 0);
  let y = at.y + tall / 2 - head * 0.72;
  say(brush, big, [l + edge - head * 0.04, y, z], head, 'word', { anchor: 'start' });
  y -= line * 1.15;
  say(brush, small, [l + edge, y, z], line, 'word', { anchor: 'start' });
  y -= at.high * 0.07;
  // The rule under it draws itself, rests, and goes again.
  const q = still ? 1 : soft(Math.min(1, ((posters.time + 2) % 6) / 1.8));
  pen.path(trace(v, [p(l + edge, y), p(l + edge + room * q, y)]), 'red', opacity);
  if (note) say(brush, note, [l + edge, y - foot * 1.9, z], foot, 'mono', { anchor: 'start' });
}
/** Where the page slides over a board rather than hangs on it, the board has a few words of its own: what is coming. */
export const card = (at: Sheet, big: string, small: string) => (b: Brush) => { if (posters.cards) talk(b, at, { big, small, still: true }); };
