/**
 * Hand-tuned draw orders: for the top 200 icons (data/top-200.mjs), and for any
 * other icon the auto rules draw in an odd order.
 *
 * Keyed by Lucide's canonical name. Indices are Lucide's element order (see the
 * icon's node in dist/icons/<name>.js, or run `npm run storyboard`).
 *
 *   order:   every element once, in draw order; [a, b] draws a and b together
 *   reverse: the complete list of elements drawn against Lucide's direction
 *            (replaces the auto rule's choice for every element)
 *   start:   { index: fraction } where a closed shape starts (0.75 = 12 o'clock on a circle)
 *   note:    why, in a few words
 *
 * An icon in the top 200 with no entry here was reviewed and the auto rules
 * were already right; it is listed in REVIEWED below so the test can tell
 * "reviewed, auto is fine" from "never looked at".
 */
export default {
  x: { order: [1, 0], note: 'the stroke from top-left first, as an X is written' },
  'circle-x': { order: [0, 2, 1], note: 'the circle, then the X as it is written' },
  'loader-circle': { reverse: [], note: 'clockwise, the way the spinner turns' },
  'log-in': { order: [2, 1, 0], note: 'the door first, then the arrow going in' },
  trophy: { order: [4, [5, 2], [0, 1], 3], reverse: [], note: 'cup, both handles, both stems, base' },
  trash: { order: [2, 3, 4, [0, 1]], note: 'can, lid, handle, then both slats' },
  'eye-off': { order: [[0, 2], 1, 3], note: 'both lids together, the pupil, then the slash across' },
  power: { order: [0, 1], note: 'the bar, then the ring' },
  gift: { order: [3, 1, 0, 2], note: 'lid, box, ribbon, bow' },
  // Not in the top 200: seen in the storyboard of Lucide 1.96's new icons.
  'car-zap': { order: [2, 1, 5, 3, 4, 0], note: 'the car and its wheels, then the bolt' },
  'laptop-minimal-off': { order: [1, 0, 3, 2], note: 'screen, base, then the slash across' },
};

/** Reviewed in the storyboard on 17 Dec 2026: the auto rules already draw these well. */
export const REVIEWED = [
  'check', 'chevron-down', 'chevron-up', 'chevron-left', 'chevron-right', 'chevrons-up-down', 'circle', 'dot',
  'search', 'ellipsis', 'grip-vertical', 'panel-left', 'arrow-left', 'arrow-right', 'minus', 'plus',
  'calendar', 'menu', 'arrow-up', 'arrow-down', 'arrow-up-right', 'arrow-down-right', 'arrow-down-left', 'arrow-up-down',
  'arrow-left-right', 'chevrons-left', 'chevrons-right', 'chevrons-up', 'chevrons-down', 'move-right', 'corner-down-left', 'external-link',
  'house', 'log-out', 'undo-2', 'redo-2', 'rotate-ccw', 'rotate-cw', 'refresh-cw', 'refresh-ccw',
  'navigation', 'compass', 'map-pin', 'circle-check', 'circle-exclamation-point', 'circle-question-mark', 'info', 'triangle-exclamation-point',
  'octagon-exclamation-point', 'ban', 'check-check', 'square-check', 'circle-plus', 'circle-minus', 'loader', 'bell',
  'shield-check', 'thumbs-up', 'thumbs-down', 'heart', 'star', 'sparkles', 'zap', 'flame',
  'award', 'badge-check', 'settings', 'settings-2', 'sliders-horizontal', 'funnel', 'square-pen', 'pencil',
  'pen', 'copy', 'clipboard', 'clipboard-check', 'download', 'upload', 'share', 'share-2',
  'send', 'link', 'link-horizontal', 'paperclip', 'save', 'printer', 'scissors', 'maximize',
  'minimize', 'maximize-2', 'minimize-2', 'eye', 'lock', 'lock-open', 'key', 'archive',
  'bookmark', 'flag', 'user', 'users', 'user-plus', 'user-round', 'user-check', 'circle-user',
  'mail', 'inbox', 'message-square', 'message-circle', 'phone', 'face-slightly-smiling', 'file', 'file-text',
  'folder', 'folder-open', 'image', 'camera', 'video', 'book-open', 'tag', 'hash',
  'layers', 'box', 'package', 'clock', 'calendar-days', 'rotate-ccw-clock', 'timer', 'alarm-clock',
  'layout-dashboard', 'layout-grid', 'list', 'list-ordered', 'list-checks', 'table', 'panel-right', 'letter-b',
  'italic', 'underline', 'type', 'code', 'terminal', 'command', 'keyboard', 'mouse-pointer',
  'sun', 'moon', 'laptop', 'monitor', 'smartphone', 'wifi', 'battery', 'cloud',
  'cloud-upload', 'database', 'server', 'cpu', 'globe', 'chart-bar', 'chart-line', 'chart-pie',
  'trending-up', 'trending-down', 'activity', 'play', 'pause', 'square', 'circle-play', 'skip-forward',
  'volume-2', 'volume-x', 'mic', 'eighth-notes', 'headphones', 'shopping-cart', 'shopping-bag', 'credit-card',
  'dollar-sign', 'wallet', 'truck', 'store', 'rocket', 'lightbulb', 'briefcase', 'building-complex',
  'graduation-cap', 'target', 'crown', 'coffee', 'palette', 'wand-sparkles', 'bot',
];
