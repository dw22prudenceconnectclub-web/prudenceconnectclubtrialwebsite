/** How far through the splash the visitor has scrolled: 0 at the top, 1 after one viewport. */
export function introProgress(scrollY: number, viewportHeight: number) {
  if (viewportHeight <= 0) return 1;
  return Math.min(Math.max(scrollY / viewportHeight, 0), 1);
}

/**
 * The splash has two scroll phases of one viewport each. `reveal` (0 to 1) drives the logo flying
 * up and shrinking while the wordmark, motto, branch and district appear. `cover` (0 to 1) starts
 * once the reveal is complete and drives the site sliding up over the splash.
 */
export function introPhases(scrollY: number, viewportHeight: number) {
  if (viewportHeight <= 0) return { reveal: 1, cover: 1 };
  const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
  return {
    reveal: clamp(scrollY / viewportHeight),
    cover: clamp((scrollY - viewportHeight) / viewportHeight),
  };
}

/**
 * Where the big centred logo ends up: a translation to the small logo slot and the scale that
 * shrinks it to the slot's size. All values are in px, measured from the stage's centre.
 */
export function logoTarget(
  stage: { width: number; height: number },
  slot: { centerX: number; centerY: number; size: number },
  bigSize: number,
) {
  return {
    dx: slot.centerX - stage.width / 2,
    dy: slot.centerY - stage.height / 2,
    scale: bigSize > 0 ? slot.size / bigSize : 1,
  };
}

/**
 * Sizes a stacked wordmark so every line is as wide as the block, while the whole stack stays
 * within `maxHeight`. `naturalWidths` are the line widths measured at `base` px.
 */
export function fitWordmark(
  naturalWidths: number[],
  maxWidth: number,
  maxHeight: number,
  lineHeight = 0.86,
  base = 100,
) {
  const perPx = naturalWidths.map((w) => base / w);
  const total = perPx.reduce((sum, k) => sum + k, 0);
  const width = Math.min(maxWidth, maxHeight / (lineHeight * total));
  return { width, sizes: perPx.map((k) => k * width) };
}
