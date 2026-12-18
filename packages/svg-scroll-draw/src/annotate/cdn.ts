/*
 * Script-tag build: `window.RoughNotation` holds `annotate` and
 * `annotationGroup`, as rough-notation's own IIFE file does, so a page using
 * `RoughNotation.annotate(el, { type: 'box' }).show()` swaps one URL.
 */
import { annotate, annotationGroup } from './index';

(globalThis as unknown as { RoughNotation: object }).RoughNotation = { annotate, annotationGroup };
