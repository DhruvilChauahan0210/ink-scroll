/**
 * The morph pairs: which stroke of one icon becomes which stroke of the other.
 * scripts/lib/morph.mjs explains the track format; `npm run storyboard:morphs`
 * renders every pair frame by frame for review (`-- --grid`: all of them at
 * their start, middle and end, by group).
 *
 * Element indexes are Lucide's element order (node scripts/nodes.mjs <name>
 * prints them). Each pair works both ways: <Menu morphTo="x" /> and
 * <X morphTo="menu" /> use the same tracks, run backwards. Pairs use Lucide's
 * current names; old ones (smile, circle-alert, unlink) resolve, and work as
 * morphTo too.
 *
 * `auto: true` works out the tracks for every element the pair's own tracks
 * leave out: strokes drawn the same stay, moved ones slide, the pieces of a
 * broken stroke share it out, and the rest draw themselves in or out
 * (resolveTracks in scripts/lib/morph.mjs). Most pairs are an icon plus or
 * minus a slash, a check or a few strokes, and say only what moves.
 *
 * `group` is the pair's place on the site and in the README (GROUPS).
 */
export const GROUPS = {
  menus: 'Menus and panels',
  arrows: 'Arrows and chevrons',
  media: 'Media and calls',
  feedback: 'Feedback and status',
  toggles: 'Toggles',
  layout: 'Layout and view',
};

export default [
  {
    // The top and bottom bars swing into the cross; the middle one shrinks into its centre.
    pair: ['menu', 'x'],
    group: 'menus',
    tracks: [
      { a: 0, b: 1 },
      { a: 2, b: 0 },
      { a: 1, b: null, at: [12, 12] },
    ],
  },
  {
    // The triangle splits in two, each half squaring into a bar.
    pair: ['play', 'pause'],
    group: 'media',
    tracks: [
      { a: 0, b: 1 },
      { a: 0, b: 0 },
    ],
  },
  {
    // The rays draw back into the sun, which swells into the crescent.
    pair: ['sun', 'moon'],
    group: 'toggles',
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
    group: 'toggles',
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
    group: 'menus',
    tracks: [
      { a: 0, b: 0 },
      { a: 1, b: 0, turn: 90 },
    ],
  },
  {
    // The whole cross turns 45° and stretches into an x.
    pair: ['plus', 'x'],
    group: 'menus',
    turn: 45,
    tracks: [
      { a: 0, b: 1 },
      { a: 1, b: 0 },
    ],
  },
  {
    // The chevron flattens and folds the other way.
    pair: ['chevron-down', 'chevron-up'],
    group: 'arrows',
    tracks: [{ a: 0, b: 0 }],
  },
  {
    // The long stroke of the check tilts into one bar of the x, the short one swings out into the other.
    pair: ['check', 'x'],
    group: 'feedback',
    tracks: [
      { a: [0, 0, 'v1'], b: 0 },
      { a: [0, 'v1', 'end'], b: 1 },
    ],
  },
  {
    // Copied: the back sheet unfolds into the check while the front one shrinks away.
    pair: ['copy', 'check'],
    group: 'feedback',
    tracks: [
      { a: 1, b: 0 },
      { a: 0, b: null, at: [15, 15] },
    ],
  },
  {
    // Submit: the arrowhead's tip drops into the check's corner, the shaft shrinks away.
    pair: ['arrow-right', 'check'],
    group: 'feedback',
    tracks: [
      { a: [1, 0, 'v1'], b: [0, 0, 'v1'], keep: true },
      { a: [1, 'v1', 'end'], b: [0, 'v1', 'end'], keep: true },
      { a: 0, b: null, at: [9, 17] },
    ],
  },
  {
    // The handle runs up its own diagonal into one bar; the lens closes into the other.
    pair: ['search', 'x'],
    group: 'menus',
    tracks: [
      { a: 0, b: 1 },
      { a: 1, b: 0 },
    ],
  },
  {
    // Back: the middle bar becomes the shaft, the outer two fold in to its tip.
    pair: ['menu', 'arrow-left'],
    group: 'menus',
    tracks: [
      { a: 1, b: 1 },
      { a: 0, b: [0, 'v1', 'end'] },
      { a: 2, b: [0, 0, 'v1'] },
    ],
  },
  {
    // The sound waves straighten into the cross.
    pair: ['volume-2', 'volume-x'],
    group: 'media',
    tracks: [
      { a: 0, b: 0 },
      { a: 1, b: 2 },
      { a: 2, b: 1 },
    ],
  },
  {
    // The shackle lifts its right leg out of the body.
    pair: ['lock', 'lock-open'],
    group: 'toggles',
    tracks: [
      { a: 0, b: 0 },
      { a: 1, b: 1 },
    ],
  },
  {
    // The bell opens where the slash crosses it; the slash draws in from the top left.
    pair: ['bell', 'bell-off'],
    group: 'toggles',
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
    group: 'media',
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
    group: 'layout',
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
    group: 'layout',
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
    group: 'toggles',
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
    group: 'arrows',
    turn: 90,
    tracks: [{ a: 0, b: 0, keep: true }],
  },
  // ── 0.4.0 ───────────────────────────────────────────────────────────────────

  // Menus and panels
  {
    // A select's chevron opens into a clear button: each arm swings into a bar.
    pair: ['chevron-down', 'x'],
    group: 'menus',
    tracks: [
      { a: [0, 0, 'v1'], b: 1 },
      { a: [0, 'v1', 'end'], b: 0 },
    ],
  },
  {
    // The dots swing round a quarter turn.
    pair: ['ellipsis', 'ellipsis-vertical'],
    group: 'menus',
    turn: 90,
    tracks: [
      { a: 0, b: 0 },
      { a: 1, b: 2 },
      { a: 2, b: 1 },
    ],
  },
  {
    // The "more" menu closes: the dots gather in the middle and the cross opens out of them.
    pair: ['ellipsis', 'x'],
    group: 'menus',
    tracks: [
      { a: 0, b: null, at: [12, 12] },
      { a: 1, b: null, at: [12, 12] },
      { a: 2, b: null, at: [12, 12] },
      { a: null, b: 0, at: [12, 12] },
      { a: null, b: 1, at: [12, 12] },
    ],
  },
  {
    // The kebab menu closes the same way.
    pair: ['ellipsis-vertical', 'x'],
    group: 'menus',
    tracks: [
      { a: 0, b: null, at: [12, 12] },
      { a: 1, b: null, at: [12, 12] },
      { a: 2, b: null, at: [12, 12] },
      { a: null, b: 0, at: [12, 12] },
      { a: null, b: 1, at: [12, 12] },
    ],
  },
  {
    // The sidebar toggle: the chevron flips over.
    pair: ['panel-left-close', 'panel-left-open'],
    group: 'menus',
    auto: true,
    tracks: [{ a: 2, b: 2 }],
  },
  {
    pair: ['panel-right-close', 'panel-right-open'],
    group: 'menus',
    auto: true,
    tracks: [{ a: 2, b: 2 }],
  },
  {
    // The arrow steps through the door, which swings round to the other side.
    pair: ['log-in', 'log-out'],
    group: 'menus',
    tracks: [
      { a: 0, b: 0 },
      { a: 1, b: 1 },
      { a: 2, b: 2 },
    ],
  },

  // Arrows and chevrons
  {
    // The chevron flattens and folds the other way.
    pair: ['chevron-left', 'chevron-right'],
    group: 'arrows',
    tracks: [{ a: 0, b: 0 }],
  },
  {
    // Half a turn.
    pair: ['arrow-up', 'arrow-down'],
    group: 'arrows',
    turn: 180,
    tracks: [
      { a: 0, b: 1 },
      { a: 1, b: 0 },
    ],
  },
  {
    pair: ['arrow-left', 'arrow-right'],
    group: 'arrows',
    turn: 180,
    tracks: [
      { a: 0, b: 1 },
      { a: 1, b: 0 },
    ],
  },
  {
    // Expand all / collapse all: each chevron flips where it is.
    pair: ['chevrons-up-down', 'chevrons-down-up'],
    group: 'arrows',
    tracks: [
      { a: 0, b: 0 },
      { a: 1, b: 1 },
    ],
  },
  {
    pair: ['chevrons-left', 'chevrons-right'],
    group: 'arrows',
    tracks: [
      { a: 0, b: 0 },
      { a: 1, b: 1 },
    ],
  },
  {
    // A sortable column picks a direction: the up arrow steps into the middle, the down one shrinks away.
    pair: ['arrow-up-down', 'arrow-up'],
    group: 'arrows',
    tracks: [
      { a: 2, b: 0 },
      { a: 3, b: 1 },
      { a: 0, b: null, at: [17, 12] },
      { a: 1, b: null, at: [17, 12] },
    ],
  },
  {
    pair: ['arrow-up-down', 'arrow-down'],
    group: 'arrows',
    tracks: [
      { a: 0, b: 1 },
      { a: 1, b: 0 },
      { a: 2, b: null, at: [7, 12] },
      { a: 3, b: null, at: [7, 12] },
    ],
  },
  {
    // Ascending to descending: the arrow turns down, each bar moves up a step and takes the next length.
    pair: ['arrow-up-narrow-wide', 'arrow-down-wide-narrow'],
    group: 'arrows',
    tracks: [
      { a: 0, b: 0 },
      { a: 1, b: 1 },
      { a: 2, b: 2 },
      { a: 3, b: 3 },
      { a: 4, b: 4 },
    ],
  },
  {
    // The line flattens and folds the other way.
    pair: ['trending-up', 'trending-down'],
    group: 'arrows',
    tracks: [
      { a: 0, b: 0 },
      { a: 1, b: 1 },
    ],
  },

  // Media and calls
  {
    // The triangle squares off into the stop button.
    pair: ['play', 'square'],
    group: 'media',
    tracks: [{ a: 0, b: 0 }],
  },
  {
    // The triangle splits into the two bars.
    pair: ['circle-play', 'circle-pause'],
    group: 'media',
    auto: true,
    tracks: [
      { a: 0, b: 1 },
      { a: 0, b: 2 },
    ],
  },
  {
    // Record to stop.
    pair: ['circle', 'square'],
    group: 'media',
    tracks: [{ a: 0, b: 0 }],
  },
  {
    // The 1 writes itself into the loop.
    pair: ['repeat', 'repeat-1'],
    group: 'media',
    auto: true,
  },
  {
    // A sound wave draws itself out from the speaker.
    pair: ['volume', 'volume-1'],
    group: 'media',
    auto: true,
  },
  {
    pair: ['volume-1', 'volume-2'],
    group: 'media',
    auto: true,
  },
  {
    // The wave straightens into one bar of the cross; the other draws itself in.
    pair: ['volume-1', 'volume-x'],
    group: 'media',
    auto: true,
    tracks: [{ a: 1, b: 2 }],
  },
  {
    // The body opens where the slash crosses it, its top corner running on round the lens, whose own outline draws back.
    pair: ['video', 'video-off'],
    group: 'media',
    auto: true,
    tracks: [
      { a: [1, 'auto'], b: 0 },
      { a: [1, 'auto'], b: 1 },
      { a: 0, b: null, at: [19, 12] },
    ],
  },
  {
    pair: ['camera', 'camera-off'],
    group: 'media',
    auto: true,
  },
  {
    // The share arrow's head straightens into the cross.
    pair: ['screen-share', 'screen-share-off'],
    group: 'media',
    auto: true,
    tracks: [{ a: 4, b: 4 }],
  },
  {
    // Hang up: the handset opens where the slash crosses it.
    pair: ['phone', 'phone-off'],
    group: 'media',
    auto: true,
  },
  {
    // A call comes in: the rings draw themselves out from the handset.
    pair: ['phone', 'phone-call'],
    group: 'media',
    auto: true,
  },

  // Feedback and status
  {
    // Delivered to read: the tick slides over and a second one draws itself in.
    pair: ['check', 'check-check'],
    group: 'feedback',
    auto: true,
  },
  {
    // Copied: a check draws itself on the front sheet.
    pair: ['copy', 'copy-check'],
    group: 'feedback',
    auto: true,
  },
  {
    pair: ['clipboard', 'clipboard-check'],
    group: 'feedback',
    auto: true,
  },
  {
    // Downloaded: the arrowhead tilts into the check, the shaft drops into its corner, the tray sinks away.
    pair: ['download', 'check'],
    group: 'feedback',
    tracks: [
      { a: 2, b: 0 },
      { a: 0, b: null, at: [9, 17] },
      { a: 1, b: null, at: [12, 21] },
    ],
  },
  {
    // Uploaded: the arrowhead folds over into the check, the shaft drops into its corner, the tray sinks away.
    pair: ['upload', 'check'],
    group: 'feedback',
    tracks: [
      { a: 1, b: 0 },
      { a: 0, b: null, at: [9, 17] },
      { a: 2, b: null, at: [12, 21] },
    ],
  },
  {
    // The arrowhead folds into the check, the shaft drops away, the cloud settles.
    pair: ['cloud-upload', 'cloud-check'],
    group: 'feedback',
    tracks: [
      { a: 1, b: 1 },
      { a: 2, b: 0 },
      { a: 0, b: null, at: [12, 17] },
    ],
  },
  {
    // Sent: the paper plane and its fold both fold down into the check.
    pair: ['send', 'check'],
    group: 'feedback',
    tracks: [
      { a: 0, b: 0 },
      { a: 1, b: 0 },
    ],
  },
  {
    // Added: the cross turns an eighth and folds into the check.
    pair: ['plus', 'check'],
    group: 'feedback',
    turn: 45,
    tracks: [
      { a: 0, b: [0, 'v1', 'end'] },
      { a: 1, b: [0, 0, 'v1'] },
    ],
  },
  {
    // Synced: the arrows spin half a turn and close into the circle, then the check draws itself.
    pair: ['refresh-cw', 'circle-check'],
    group: 'feedback',
    auto: true,
    tracks: [
      { a: 0, b: [0, 0, 0.5], turn: 180 },
      { a: 2, b: [0, 0.5, 1], turn: 180 },
      // Each arrowhead draws into its arc's end; `at` is where that end lands, half a turn on.
      { a: 1, b: null, at: [3, 16], turn: 180 },
      { a: 3, b: null, at: [21, 8], turn: 180 },
    ],
  },
  {
    // Loaded: the spinner's arc spins round and closes into the circle, then the check draws itself.
    pair: ['loader-circle', 'circle-check'],
    group: 'feedback',
    auto: true,
    tracks: [{ a: 0, b: 0, turn: 270 }],
  },
  {
    // Failed: the arc spins round and closes into the circle, the cross opens out of its centre.
    pair: ['loader-circle', 'circle-x'],
    group: 'feedback',
    tracks: [
      { a: 0, b: 0, turn: 270 },
      { a: null, b: 1, at: [12, 12] },
      { a: null, b: 2, at: [12, 12] },
    ],
  },
  {
    // Fixed: the exclamation mark bends into a check.
    pair: ['circle-alert', 'circle-check'],
    group: 'feedback',
    auto: true,
    tracks: [
      { a: 1, b: [1, 0, 'v1'] },
      { a: 2, b: [1, 'v1', 'end'] },
    ],
  },
  {
    // Success to error: the check's arms swing into the cross.
    pair: ['circle-check', 'circle-x'],
    group: 'feedback',
    auto: true,
    tracks: [
      { a: [1, 0, 'v1'], b: 1 },
      { a: [1, 'v1', 'end'], b: 2 },
    ],
  },
  {
    // Done editing: the pencil folds into the check.
    pair: ['pencil', 'check'],
    group: 'feedback',
    tracks: [
      { a: 0, b: 0 },
      { a: 1, b: null, at: [17, 7] },
    ],
  },
  {
    pair: ['bookmark', 'bookmark-check'],
    group: 'feedback',
    auto: true,
  },
  {
    // Saved: the plus turns an eighth and folds into the check.
    pair: ['bookmark-plus', 'bookmark-check'],
    group: 'feedback',
    auto: true,
    tracks: [
      { a: 1, b: [1, 0, 'v1'], turn: 45, center: [12, 10] },
      { a: 0, b: [1, 'v1', 'end'], turn: 45, center: [12, 10] },
    ],
  },
  {
    // The smile turns over.
    pair: ['smile', 'frown'],
    group: 'feedback',
    auto: true,
    tracks: [{ a: 1, b: 2 }],
  },
  {
    // Follow to following: the plus folds into a check.
    pair: ['user-plus', 'user-check'],
    group: 'feedback',
    auto: true,
    tracks: [
      { a: 3, b: [0, 0, 'v1'], turn: 45, center: [19, 11] },
      { a: 2, b: [0, 'v1', 'end'], turn: 45, center: [19, 11] },
    ],
  },
  {
    // The upright turns down onto the bar.
    pair: ['user-plus', 'user-minus'],
    group: 'feedback',
    auto: true,
    tracks: [
      { a: 3, b: 2 },
      { a: 2, b: 2, turn: 90, center: [19, 11] },
    ],
  },
  {
    // The envelope opens: its top rises into the open flap, the fold drops inside.
    pair: ['mail', 'mail-open'],
    group: 'feedback',
    tracks: [
      { a: 0, b: 1 },
      { a: 1, b: 0 },
    ],
  },
  {
    pair: ['mail', 'mail-check'],
    group: 'feedback',
    auto: true,
  },
  {
    // A ring draws itself on the bell.
    pair: ['bell', 'bell-ring'],
    group: 'feedback',
    auto: true,
  },
  {
    // An unread dot draws itself in.
    pair: ['bell', 'bell-dot'],
    group: 'feedback',
    auto: true,
  },
  {
    pair: ['badge', 'badge-check'],
    group: 'feedback',
    auto: true,
  },
  {
    pair: ['shield', 'shield-check'],
    group: 'feedback',
    auto: true,
  },
  {
    pair: ['calendar', 'calendar-check'],
    group: 'feedback',
    auto: true,
  },
  {
    pair: ['file', 'file-check'],
    group: 'feedback',
    auto: true,
  },
  {
    // The folder opens.
    pair: ['folder', 'folder-open'],
    group: 'feedback',
    tracks: [{ a: 0, b: 0 }],
  },
  {
    // The upright turns down onto the bar.
    pair: ['circle-plus', 'circle-minus'],
    group: 'feedback',
    auto: true,
    tracks: [
      { a: 1, b: 1 },
      { a: 2, b: 1, turn: 90 },
    ],
  },
  {
    // Added: the cross turns an eighth and folds into the check.
    pair: ['circle-plus', 'circle-check'],
    group: 'feedback',
    auto: true,
    tracks: [
      { a: 1, b: [1, 'v1', 'end'], turn: 45 },
      { a: 2, b: [1, 0, 'v1'], turn: 45 },
    ],
  },

  // Toggles
  {
    // A blink: both lids close onto the lower one, the lashes draw themselves down.
    pair: ['eye', 'eye-closed'],
    group: 'toggles',
    auto: true,
    tracks: [
      { a: [0, 0, 0.5], b: 1 },
      { a: [0, 0.5, 1], b: 1 },
      { a: 1, b: null, at: [12, 15] },
    ],
  },
  {
    // The shackle lifts its right leg out of the body.
    pair: ['lock-keyhole', 'lock-keyhole-open'],
    group: 'toggles',
    auto: true,
    tracks: [{ a: 2, b: 2 }],
  },
  {
    // The rune's first stroke runs out into the slash; the rest open where it crosses them.
    pair: ['bluetooth', 'bluetooth-off'],
    group: 'toggles',
    tracks: [
      { a: [0, 0, 'v1'], b: 1 },
      { a: [0, 'v1', 'v3'], b: 0 },
      { a: [0, 'v3', 'end'], b: 2 },
    ],
  },
  { pair: ['cloud', 'cloud-off'], group: 'toggles', auto: true },
  { pair: ['lightbulb', 'lightbulb-off'], group: 'toggles', auto: true },
  { pair: ['power', 'power-off'], group: 'toggles', auto: true },
  {
    // The link between the two halves draws itself out; the break marks draw in.
    pair: ['link', 'unlink'],
    group: 'toggles',
    auto: true,
  },
  { pair: ['pin', 'pin-off'], group: 'toggles', auto: true },
  { pair: ['image', 'image-off'], group: 'toggles', auto: true },
  { pair: ['monitor', 'monitor-off'], group: 'toggles', auto: true },
  { pair: ['heart', 'heart-off'], group: 'toggles', auto: true },
  { pair: ['star', 'star-off'], group: 'toggles', auto: true },
  { pair: ['funnel', 'funnel-x'], group: 'toggles', auto: true },
  {
    // The knob slides across.
    pair: ['toggle-left', 'toggle-right'],
    group: 'toggles',
    auto: true,
  },
  {
    // A checkbox: the check draws itself in.
    pair: ['square', 'square-check'],
    group: 'toggles',
    auto: true,
  },
  {
    pair: ['circle', 'circle-check'],
    group: 'toggles',
    auto: true,
  },
  {
    // A radio button: the dot grows from the centre.
    pair: ['circle', 'circle-dot'],
    group: 'toggles',
    auto: true,
  },
  {
    // Checked to indeterminate: the check flattens into the bar.
    pair: ['square-check', 'square-minus'],
    group: 'toggles',
    auto: true,
    tracks: [{ a: 1, b: 1 }],
  },
  {
    // The upright turns down onto the bar.
    pair: ['square-plus', 'square-minus'],
    group: 'toggles',
    auto: true,
    tracks: [
      { a: 1, b: 1 },
      { a: 2, b: 1, turn: 90 },
    ],
  },
  {
    // Dark to system: the crescent's outer arc opens into three sides of the screen, its inner arc straightens into the fourth.
    pair: ['moon', 'monitor'],
    group: 'toggles',
    auto: true,
    tracks: [
      { a: [0, 0, 0.705], b: [0, 0.47, 0.27], keep: true },
      { a: [0, 0.705, 1], b: [0, 0.27, 0.47], keep: true },
    ],
  },
  {
    // Light to system: the sun squares into the screen, the bottom ray drops into the stand, the rest draw back.
    pair: ['sun', 'monitor'],
    group: 'toggles',
    auto: true,
    tracks: [
      { a: 0, b: 0 },
      { a: 2, b: 2 },
    ],
  },

  // Layout and view
  {
    // The right-hand squares open into the list's lines.
    pair: ['layout-grid', 'layout-list'],
    group: 'layout',
    auto: true,
    tracks: [
      { a: [1, 'auto'], b: 2 },
      { a: [1, 'auto'], b: 3 },
      { a: [2, 'auto'], b: 4 },
      { a: [2, 'auto'], b: 5 },
    ],
  },
  {
    // The divider turns a quarter.
    pair: ['rows-2', 'columns-2'],
    group: 'layout',
    auto: true,
    tracks: [{ a: 1, b: 1, turn: 90 }],
  },
  {
    // Each corner slides in along the diagonal and folds the other way.
    pair: ['maximize-2', 'minimize-2'],
    group: 'layout',
    auto: true,
    tracks: [
      { a: 0, b: 1 },
      { a: 3, b: 3 },
    ],
  },
  {
    // The upright turns down onto the bar.
    pair: ['zoom-in', 'zoom-out'],
    group: 'layout',
    auto: true,
    tracks: [
      { a: 3, b: 2 },
      { a: 2, b: 2, turn: 90, center: [11, 11] },
    ],
  },
  {
    // The lines slide to their new edge.
    pair: ['text-align-start', 'text-align-center'],
    group: 'layout',
    auto: true,
    tracks: [
      { a: 1, b: 1 },
      { a: 2, b: 2 },
    ],
  },
  {
    pair: ['text-align-center', 'text-align-end'],
    group: 'layout',
    auto: true,
    tracks: [
      { a: 1, b: 1 },
      { a: 2, b: 2 },
    ],
  },
];
