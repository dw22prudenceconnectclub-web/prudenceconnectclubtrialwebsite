/** How far through the splash the visitor has scrolled: 0 at the top, 1 after one viewport. */
export function introProgress(scrollY: number, viewportHeight: number) {
  if (viewportHeight <= 0) return 1;
  return Math.min(Math.max(scrollY / viewportHeight, 0), 1);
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
