/**
 * The morph pairs: which stroke of one icon becomes which stroke of the other.
 * scripts/lib/morph.mjs explains the track format; `npm run storyboard -- --morphs`
 * renders every pair frame by frame for review.
 *
 * Element indexes are Lucide's element order (node scripts/nodes.mjs <name>
 * prints them). Each pair works both ways: <Menu morphTo="x" /> and
 * <X morphTo="menu" /> use the same tracks, run backwards.
 */
export default [
  {
    // The top and bottom bars swing into the cross; the middle one shrinks into its centre.
    pair: ['menu', 'x'],
    tracks: [
      { a: 0, b: 1 },
      { a: 2, b: 0 },
      { a: 1, b: null, at: [12, 12] },
    ],
  },
  {
    // The triangle splits in two, each half squaring into a bar.
    pair: ['play', 'pause'],
    tracks: [
      { a: 0, b: 1 },
      { a: 0, b: 0 },
    ],
  },
  {
    // The rays draw back into the sun, which swells into the crescent.
    pair: ['sun', 'moon'],
    tracks: [
      { a: 0, b: 0, points: 8 },
      { a: 1, b: null, at: [12, 4] },
      { a: 2, b: null, at: [12, 20] },
      { a: 3, b: null, at: [6.34, 6.34] },
      { a: 4, b: null, at: [17.66, 17.66] },
      { a: 5, b: null, at: [4, 12] },
      { a: 6, b: null, at: [20, 12] },
      { a: 7, b: null, at: [6.34, 17.66] },
      { a: 8, b: null, at: [17.66, 6.34] },
    ],
  },
  {
    // The outline and the pupil open where the slash crosses them; the slash draws in from the top left.
    pair: ['eye', 'eye-off'],
    tracks: [
      { a: [0, 'auto'], b: 0 },
      { a: [0, 'auto'], b: 2 },
      { a: [1, 'auto'], b: 1 },
      { a: null, b: 3, at: [2, 2] },
    ],
  },
  {
    // The upright turns down onto the bar.
    pair: ['plus', 'minus'],
    tracks: [
      { a: 0, b: 0 },
      { a: 1, b: 0, turn: 90 },
    ],
  },
  {
    // The whole cross turns 45° and stretches into an x.
    pair: ['plus', 'x'],
    turn: 45,
    tracks: [
      { a: 0, b: 1 },
      { a: 1, b: 0 },
    ],
  },
  {
    // The chevron flattens and folds the other way.
    pair: ['chevron-down', 'chevron-up'],
    tracks: [{ a: 0, b: 0 }],
  },
  {
    // The long stroke of the check tilts into one bar of the x, the short one swings out into the other.
    pair: ['check', 'x'],
    tracks: [
      { a: [0, 0, 'v1'], b: 0 },
      { a: [0, 'v1', 'end'], b: 1 },
    ],
  },
  {
    // Copied: the back sheet unfolds into the check while the front one shrinks away.
    pair: ['copy', 'check'],
    tracks: [
      { a: 1, b: 0 },
      { a: 0, b: null, at: [15, 15] },
    ],
  },
  {
    // Submit: the arrowhead's tip drops into the check's corner, the shaft shrinks away.
    pair: ['arrow-right', 'check'],
    tracks: [
      { a: [1, 0, 'v1'], b: [0, 0, 'v1'], keep: true },
      { a: [1, 'v1', 'end'], b: [0, 'v1', 'end'], keep: true },
      { a: 0, b: null, at: [9, 17] },
    ],
  },
  {
    // The handle runs up its own diagonal into one bar; the lens closes into the other.
    pair: ['search', 'x'],
    tracks: [
      { a: 0, b: 1 },
      { a: 1, b: 0 },
    ],
  },
  {
    // Back: the middle bar becomes the shaft, the outer two fold in to its tip.
    pair: ['menu', 'arrow-left'],
    tracks: [
      { a: 1, b: 1 },
      { a: 0, b: [0, 'v1', 'end'] },
      { a: 2, b: [0, 0, 'v1'] },
    ],
  },
  {
    // The sound waves straighten into the cross.
    pair: ['volume-2', 'volume-x'],
    tracks: [
      { a: 0, b: 0 },
      { a: 1, b: 2 },
      { a: 2, b: 1 },
    ],
  },
  {
    // The shackle lifts its right leg out of the body.
    pair: ['lock', 'lock-open'],
    tracks: [
      { a: 0, b: 0 },
      { a: 1, b: 1 },
    ],
  },
  {
    // The bell opens where the slash crosses it; the slash draws in from the top left.
    pair: ['bell', 'bell-off'],
    tracks: [
      { a: 0, b: 0 },
      { a: [1, 'auto'], b: 1 },
      { a: [1, 'auto'], b: 3 },
      { a: null, b: 2, at: [2, 2] },
    ],
  },
  {
    // The capsule and the cup open where the slash crosses them.
    pair: ['mic', 'mic-off'],
    tracks: [
      { a: 0, b: 0 },
      { a: [2, 'auto'], b: 1 },
      { a: [2, 'auto'], b: 5 },
      { a: [1, 'auto'], b: 2 },
      { a: [1, 'auto'], b: 3 },
      { a: null, b: 4, at: [2, 2] },
    ],
  },
  {
    // Each corner folds in on itself.
    pair: ['maximize', 'minimize'],
    tracks: [
      { a: 0, b: 0, keep: true },
      { a: 1, b: 1, keep: true },
      { a: 2, b: 2, keep: true },
      { a: 3, b: 3, keep: true },
    ],
  },
  {
    // The rows' dots open into the left squares, two lines fold into the right ones.
    pair: ['list', 'layout-grid'],
    tracks: [
      { a: 0, b: 0 },
      { a: 2, b: 3 },
      { a: 3, b: 1 },
      { a: 5, b: 2 },
      { a: 1, b: null, at: [3, 12] },
      { a: 4, b: null, at: [14.5, 12] },
    ],
  },
  {
    // The two outer arcs break where the slash crosses them.
    pair: ['wifi', 'wifi-off'],
    tracks: [
      { a: 0, b: 0 },
      { a: 3, b: 1 },
      { a: [2, 'auto'], b: 2 },
      { a: [2, 'auto'], b: 3 },
      { a: [1, 'auto'], b: 4 },
      { a: [1, 'auto'], b: 5 },
      { a: null, b: 6, at: [2, 2] },
    ],
  },
  {
    // A quarter turn.
    pair: ['chevron-right', 'chevron-down'],
    turn: 90,
    tracks: [{ a: 0, b: 0, keep: true }],
  },
];
