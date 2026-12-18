/*
 * The probe for scrollama-pair.html: the same calls on scrollama 3.2.0 and on
 * ours, each callback logged as a line (`enter 2 down`, `exit 0 up`,
 * `progress 1 0.4950 down`), and after each scroll has settled a line `@<y>`
 * in both, so the spec can compare two lists frame by frame.
 */
const cdn = new URLSearchParams(location.search).get('ours') === 'cdn';
const ours = cdn ? window.scrollama : (await import('/dist/scrollama/index.mjs')).default;
const real = window.__real;

const made = { real: null, ours: null };
const logs = { real: [], ours: [] };
const box = document.getElementById('box');
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
/** Two frames and a task: ours runs in a frame, scrollama's observers report in a task after it. */
const settle = async () => {
  await frame();
  await frame();
  await new Promise((r) => setTimeout(r, 0));
};
const mark = (y) => {
  logs.real.push(`@${y}`);
  logs.ours.push(`@${y}`);
};
const scroller = () => (document.documentElement.className === 'boxed' ? box : document.scrollingElement);

function make(lib, options) {
  const log = logs[lib];
  const opts = { step: '.step', ...options };
  if (opts.container === '#box') opts.container = box;
  if (opts.root === '#box') opts.root = box;
  return (lib === 'real' ? real : ours)()
    .setup(opts)
    .onStepEnter((r) => log.push(`enter ${r.index} ${r.direction}`))
    .onStepExit((r) => log.push(`exit ${r.index} ${r.direction}`))
    .onStepProgress((r) => log.push(`progress ${r.index} ${r.progress.toFixed(4)} ${r.direction}`));
}

window.__probe = {
  which: () => ({ ours: ours === window.scrollama ? 'global' : 'module', same: ours === real }),
  setup: async (options = {}) => {
    made.real = make('real', options);
    made.ours = make('ours', options);
    await settle();
    mark('setup');
  },
  /** Call a method on both, with the same arguments. */
  both: async (method, ...args) => {
    made.real[method](...args);
    made.ours[method](...args);
    await settle();
    mark(method);
  },
  /** Scroll to each position in turn, settling after each. */
  go: async (positions) => {
    for (const y of positions) {
      scroller().scrollTop = y;
      await settle();
      mark(y);
    }
  },
  /** Scroll smoothly to `y` and wait until it stops: every frame on the way is seen by both. */
  glide: async (y) => {
    scroller().scrollTo({ top: y, behavior: 'smooth' });
    let last = -1;
    let still = 0;
    while (still < 30 && Math.abs(scroller().scrollTop - y) > 1) {
      await frame();
      const now = scroller().scrollTop;
      still = now === last ? still + 1 : 0;
      last = now;
    }
    await settle();
    mark(y);
  },
  /** Step `i` grows to `h` px, the page still. */
  grow: async (i, h) => {
    document.querySelectorAll('.step')[i].style.height = `${h}px`;
    for (let n = 0; n < 4; n++) await frame();
    await new Promise((r) => setTimeout(r, 0));
    mark('grow');
  },
  logs: () => logs,
  at: () => scroller().scrollTop,
  clear: () => {
    logs.real.length = 0;
    logs.ours.length = 0;
  },
};
window.__ready = true;
