/*
 * Script-tag build: `window.scrollama` is the function, as scrollama's own
 * build/scrollama.min.js defines it, so a page loading
 * `<script src="https://unpkg.com/scrollama">` swaps one URL.
 */
import scrollama from './index';

(globalThis as unknown as { scrollama: typeof scrollama }).scrollama = scrollama;
