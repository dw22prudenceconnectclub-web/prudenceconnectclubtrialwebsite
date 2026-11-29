import { describe, expect, it } from "vitest";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH, passwordProblem } from "@/lib/password";

describe("passwordProblem", () => {
  const good = "a-long-enough-pass";

  it("accepts a matching password of acceptable length", () => {
    expect(passwordProblem(good, good)).toBe("");
  });

  it("rejects short and over-long passwords", () => {
    const short = "x".repeat(MIN_PASSWORD_LENGTH - 1);
    const long = "x".repeat(MAX_PASSWORD_LENGTH + 1);
    expect(passwordProblem(short, short)).toMatch(/at least/);
    expect(passwordProblem(long, long)).toMatch(/at most/);
  });

  it("rejects a mismatched confirmation", () => {
    expect(passwordProblem(good, `${good}!`)).toMatch(/do not match/);
  });

  it("rejects reusing the current password when changing", () => {
    expect(passwordProblem(good, good, good)).toMatch(/different/);
    expect(passwordProblem(good, good, "another-old-pass")).toBe("");
  });
});
