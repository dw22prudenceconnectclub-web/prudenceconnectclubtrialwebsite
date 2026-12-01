import { describe, expect, it } from "vitest";
import { normalizePhone, registrationProblem } from "@/lib/registration";

const valid = {
  name: "Aarav Sharma",
  phone: "+91 98765-43210",
  grade: "11",
  section: "A",
  schoolBranch: "Dwarka",
};

describe("registration", () => {
  it("normalises phone numbers", () => {
    expect(normalizePhone("+91 98765-43210")).toBe("+919876543210");
    expect(normalizePhone(" (98765) 43210 ")).toBe("9876543210");
  });

  it("accepts complete details", () => {
    expect(registrationProblem(valid)).toBe("");
  });

  it("rejects each missing or invalid field", () => {
    expect(registrationProblem({ ...valid, name: "A" })).toMatch(/full name/);
    expect(registrationProblem({ ...valid, phone: "12345" })).toMatch(/phone/);
    expect(registrationProblem({ ...valid, grade: " " })).toMatch(/grade/);
    expect(registrationProblem({ ...valid, section: "" })).toMatch(/section/);
    expect(registrationProblem({ ...valid, schoolBranch: "D" })).toMatch(/branch/);
  });
});
