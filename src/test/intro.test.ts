import { describe, expect, it } from "vitest";
import { fitWordmark, introProgress } from "@/lib/intro";

describe("splash intro maths", () => {
  it("clamps scroll progress between 0 and 1", () => {
    expect(introProgress(-20, 800)).toBe(0);
    expect(introProgress(400, 800)).toBe(0.5);
    expect(introProgress(5000, 800)).toBe(1);
    expect(introProgress(100, 0)).toBe(1);
  });

  it("fills the width when there is enough height", () => {
    const { width, sizes } = fitWordmark([800, 700, 400], 1000, 5000);
    expect(width).toBe(1000);
    expect(sizes[0]).toBeCloseTo(125);
    expect(sizes[2]).toBeCloseTo(250);
  });

  it("shrinks the whole stack to fit a short viewport, keeping every line equally wide", () => {
    const { width, sizes } = fitWordmark([800, 700, 400], 1000, 300);
    expect(width).toBeLessThan(1000);
    const stackHeight = sizes.reduce((sum, s) => sum + s * 0.86, 0);
    expect(stackHeight).toBeCloseTo(300);
    expect(sizes[0]! * 8).toBeCloseTo(width);
  });
});
