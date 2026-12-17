/**
 * The 200 Lucide icons whose draw order is tuned by hand (data/overrides.mjs).
 *
 * Picked from what app UIs actually render: the icons shadcn/ui's components
 * and blocks import (check, x, chevrons, circle, dot, search, panel-left,
 * ellipsis, grip-vertical, …), then navigation, actions, status, media,
 * commerce and editor icons common to dashboards and landing pages. Written
 * as lucide-react names; aliases resolve (e.g. `edit` → square-pen).
 */
export default [
  // shadcn/ui components
  'check', 'x', 'chevron-down', 'chevron-up', 'chevron-left', 'chevron-right', 'chevrons-up-down',
  'circle', 'dot', 'search', 'ellipsis', 'grip-vertical', 'panel-left', 'arrow-left', 'arrow-right',
  'minus', 'plus', 'loader-circle', 'calendar', 'menu',
  // arrows and navigation
  'arrow-up', 'arrow-down', 'arrow-up-right', 'arrow-down-right', 'arrow-down-left', 
  'arrow-up-down', 'arrow-left-right', 'chevrons-left', 'chevrons-right', 'chevrons-up',
  'chevrons-down', 'move-right', 'corner-down-left', 'external-link', 'house', 'log-in', 'log-out',
  'undo-2', 'redo-2', 'rotate-ccw', 'rotate-cw', 'refresh-cw', 'refresh-ccw', 'navigation', 'compass', 'map-pin',
  // status and feedback
  'circle-check', 'circle-x', 'circle-alert', 'circle-help', 'info', 'triangle-alert', 'octagon-alert', 'ban',
  'check-check', 'square-check', 'circle-plus', 'circle-minus', 'loader', 'bell', 'shield-check',
  'thumbs-up', 'thumbs-down', 'heart', 'star', 'sparkles', 'zap', 'flame', 'award', 'trophy', 'badge-check',
  // actions
  'settings', 'settings-2', 'sliders-horizontal', 'funnel', 'trash', 'square-pen', 'pencil', 'pen', 'copy',
  'clipboard', 'clipboard-check', 'download', 'upload', 'share', 'share-2', 'send', 'link', 'link-2', 'paperclip',
  'save', 'printer', 'scissors', 'maximize', 'minimize', 'maximize-2', 'minimize-2', 'eye', 'eye-off',
  'lock', 'lock-open', 'key', 'power', 'archive', 'bookmark', 'flag',
  // people and communication
  'user', 'users', 'user-plus', 'user-round', 'user-check', 'circle-user', 'mail', 'inbox', 'message-square', 'message-circle',
  'phone', 'smile', 
  // content and files
  'file', 'file-text', 'folder', 'folder-open', 'image', 'camera', 'video', 'book-open', 'tag', 'hash',
  'layers', 'box', 'package', 'clock', 'calendar-days', 'history', 'timer', 'alarm-clock',
  // layout and editor
  'layout-dashboard', 'layout-grid', 'list', 'list-ordered', 'list-checks', 'table', 'panel-right',
  'bold', 'italic', 'underline', 'type', 'code', 'terminal', 'command', 'keyboard', 'mouse-pointer',
  // devices and data
  'sun', 'moon', 'laptop', 'monitor', 'smartphone', 'wifi', 'battery', 'cloud', 'cloud-upload', 'database', 'server', 'cpu',
  'globe', 'chart-bar', 'chart-line', 'chart-pie', 'trending-up', 'trending-down', 'activity',
  // media
  'play', 'pause', 'square', 'circle-play', 'skip-forward', 'volume-2', 'volume-x', 'mic', 'music', 'headphones',
  // commerce and misc
  'shopping-cart', 'shopping-bag', 'credit-card', 'dollar-sign', 'wallet', 'gift', 'truck', 'store', 'rocket', 'lightbulb',
  'briefcase', 'building-2', 'graduation-cap', 'target', 'crown', 'coffee', 'palette', 'wand-sparkles', 'bot', 
];
