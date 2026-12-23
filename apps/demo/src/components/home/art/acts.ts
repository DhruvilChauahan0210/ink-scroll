/** Every opening of the page has the same two parts, and draws as many lines in the first. */
export const LINES = 32;
/** By how far the page is scrolled over it: the lines are drawn while you come round behind whoever travels, and then you follow, with hardly a breath between. */
export const TURNED = 0.46;
export const LEAVE = 0.485;

/** From `a` to `b`, with a speed to start at and one to end at. */
export const glide = (t: number, a: number, b: number, from: number, to: number) => a + (b - a) * t * t * (3 - 2 * t) + from * t * (1 - t) ** 2 - to * t * t * (1 - t);
