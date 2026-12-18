/**
 * What each morph pair of svg-scroll-draw-icons is for, in one line: the UI
 * that toggles between the two icons. /morphing-icons lists every pair by
 * group with this line, and fails the build when a pair has none, so a pair
 * added to packages/icons/data/morphs.mjs gets its line here too.
 *
 * Keys are `a--b` in Lucide's current names, as the package's meta.json
 * lists the pair (circle-exclamation-point is CircleAlert, link-broken is
 * Unlink, face-slightly-smiling is Smile).
 */
export const MORPH_USES: Record<string, string> = {
  // Menus and panels
  'menu--x': 'The hamburger menu that turns into a close button: mobile navigation, drawers, sheets.',
  'menu--arrow-left': 'A menu button that becomes a back arrow once a sub-page or drawer is open.',
  'plus--minus': 'Accordions, expandable rows and steppers: open and close.',
  'plus--x': 'A floating action button that opens a menu and closes it again.',
  'search--x': 'A search button that opens a field, then closes or clears it.',
  'chevron-down--x': 'A select or combobox whose chevron becomes a clear button once something is picked.',
  'ellipsis--ellipsis-vertical': 'A “more” button that follows the layout: a row of dots on desktop, a column on phones.',
  'ellipsis--x': 'A “more” menu that closes from the same button.',
  'ellipsis-vertical--x': 'The kebab menu on cards, table rows and mobile toolbars, closing.',
  'panel-left-close--panel-left-open': 'The sidebar toggle of dashboards and shadcn/ui-style app shells.',
  'panel-right-close--panel-right-open': 'Inspector, comments and detail panels on the right.',
  'log-in--log-out': 'The account button in a header: sign in, sign out.',

  // Arrows and chevrons
  'chevron-down--chevron-up': 'Accordions, dropdowns and “show more” links.',
  'chevron-right--chevron-down': 'Tree views, file explorers and disclosure rows.',
  'chevron-left--chevron-right': 'Collapsible side panels and carousels.',
  'arrow-up--arrow-down': 'Sort direction, and scroll to top or to bottom.',
  'arrow-left--arrow-right': 'Direction and swap toggles, right-to-left layouts.',
  'chevrons-up-down--chevrons-down-up': 'Expand all and collapse all.',
  'chevrons-left--chevrons-right': 'A sidebar rail that collapses and expands.',
  'arrow-up-down--arrow-up': 'A sortable table column (the shadcn/ui data table) sorted ascending.',
  'arrow-up-down--arrow-down': 'The same column sorted descending.',
  'arrow-up-narrow-wide--arrow-down-wide-narrow': 'Sort ascending or descending buttons in lists and tables.',
  'trending-up--trending-down': 'KPI and stat cards whose trend changes direction.',

  // Media and calls
  'play--pause': 'Every audio and video player.',
  'play--square': 'Play and stop: recorders, timers, live streams.',
  'circle-play--circle-pause': 'The big play button over a video.',
  'circle--square': 'Record and stop.',
  'volume-2--volume-x': 'Mute and unmute.',
  'volume--volume-1': 'A volume icon that follows its slider, from silent to low.',
  'volume-1--volume-2': 'The same icon from low to loud.',
  'volume-1--volume-x': 'Muting from a low volume.',
  'repeat--repeat-1': 'Repeat all and repeat one in a music player.',
  'mic--mic-off': 'Mute the microphone in calls, voice notes and dictation.',
  'video--video-off': 'Turn the camera on or off in a video call.',
  'camera--camera-off': 'Camera access on or off.',
  'screen-share--screen-share-off': 'Start and stop sharing the screen in a call.',
  'phone--phone-off': 'Hang up.',
  'phone--phone-call': 'A call coming in, or ringing out.',

  // Feedback and status
  'check--x': 'Valid and invalid, accept and reject.',
  'copy--check': 'Copy to clipboard: the copy button that says it worked.',
  'arrow-right--check': 'A submit or next button that confirms when it is done.',
  'check--check-check': 'Message receipts: delivered, then read.',
  'copy--copy-check': 'Copy to clipboard, keeping the sheets: a check is drawn on the copy.',
  'clipboard--clipboard-check': 'Copied, with the clipboard kept.',
  'download--check': 'A download button that confirms the file is saved.',
  'upload--check': 'An upload button that confirms the file arrived.',
  'cloud-upload--cloud-check': 'Saved to the cloud: sync and backup status.',
  'send--check': 'A send button: message, form or invite sent.',
  'plus--check': 'Add to cart, follow, add to list: added.',
  'refresh-cw--circle-check': 'A sync or refresh button that confirms it is up to date.',
  'loader-circle--circle-check': 'A spinner that finishes in a check: loading, then done.',
  'loader-circle--circle-x': 'A spinner that ends in an error.',
  'circle-exclamation-point--circle-check': 'Form validation: a warning that turns into a pass once fixed.',
  'circle-check--circle-x': 'Status that flips between success and failure: checks, deploys, tests.',
  'pencil--check': 'Edit, then save: inline editing.',
  'bookmark--bookmark-check': 'Save for later: saved.',
  'bookmark-plus--bookmark-check': 'Add to saved: added.',
  'face-slightly-smiling--face-slightly-frowning': 'Feedback widgets and ratings: happy or not.',
  'user-plus--user-check': 'Follow and following, invite and invited.',
  'user-plus--user-minus': 'Follow and unfollow, add and remove a member.',
  'mail--mail-open': 'Unread and read.',
  'mail--mail-check': 'Email sent, or address verified.',
  'bell--bell-ring': 'A notification arriving.',
  'bell--bell-dot': 'Unread notifications.',
  'badge--badge-check': 'Verified accounts and profiles.',
  'shield--shield-check': 'Secured, protected, two-factor on.',
  'calendar--calendar-check': 'Booked, scheduled, attending.',
  'file--file-check': 'A document uploaded, signed or approved.',
  'folder--folder-open': 'Folders in a tree view or file browser, opening.',
  'circle-plus--circle-minus': 'Expand and collapse a row or section.',
  'circle-plus--circle-check': 'An add button that confirms: added, enrolled, selected.',

  // Toggles
  'sun--moon': 'The light and dark theme toggle.',
  'eye--eye-off': 'Show and hide a password, or a hidden item.',
  'lock--lock-open': 'Locked and unlocked.',
  'bell--bell-off': 'Notifications on and off.',
  'wifi--wifi-off': 'Online and offline.',
  'eye--eye-closed': 'Show and hide a password, as a blink.',
  'lock-keyhole--lock-keyhole-open': 'Locked and unlocked, with a keyhole: vaults, private items.',
  'bluetooth--bluetooth-off': 'Device settings and control panels.',
  'cloud--cloud-off': 'Synced and offline.',
  'lightbulb--lightbulb-off': 'Lights on and off; also a theme toggle.',
  'power--power-off': 'Devices on and off in a dashboard.',
  'link--link-broken': 'Link and unlink: connected accounts, linked records.',
  'pin--pin-off': 'Pin and unpin a message, a chat or a tab.',
  'image--image-off': 'Show and hide images.',
  'monitor--monitor-off': 'A display or screen on and off.',
  'heart--heart-off': 'Add to and remove from favourites.',
  'star--star-off': 'Star and unstar.',
  'funnel--funnel-x': 'Filter, and clear the filter.',
  'toggle-left--toggle-right': 'A switch, off and on.',
  'square--square-check': 'A checkbox.',
  'circle--circle-check': 'A task or step done.',
  'circle--circle-dot': 'A radio button.',
  'square-check--square-minus': 'A checkbox between checked and partly checked.',
  'square-plus--square-minus': 'Tree and table rows that expand and collapse.',
  'moon--monitor': 'A three-way theme switch: dark to system.',
  'sun--monitor': 'A three-way theme switch: light to system.',

  // Layout and view
  'maximize--minimize': 'Full screen and back.',
  'list--layout-grid': 'List and grid views.',
  'layout-grid--layout-list': 'Grid and list views in file browsers and galleries.',
  'rows-2--columns-2': 'Split vertically or horizontally.',
  'maximize-2--minimize-2': 'Expand a panel or a video, and shrink it back.',
  'zoom-in--zoom-out': 'Zoom in and out.',
  'text-align-start--text-align-center': 'Text alignment in an editor toolbar: left to centre.',
  'text-align-center--text-align-end': 'Centre to right.',
};

/** The line for a pair, either way round. */
export function morphUse(a: string, b: string): string | undefined {
  return MORPH_USES[`${a}--${b}`] ?? MORPH_USES[`${b}--${a}`];
}
