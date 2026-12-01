export type RegistrationInput = {
  name: string;
  phone: string;
  grade: string;
  section: string;
  schoolBranch: string;
};

/** Keeps digits and one leading +, so "+91 98765-43210" and "9876543210" both validate and store cleanly. */
export function normalizePhone(raw: string) {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, "");
  return trimmed.startsWith("+") ? `+${digits}` : digits;
}

/** Returns the first problem with the registration details, or "" when they are acceptable. */
export function registrationProblem(input: RegistrationInput): string {
  const name = input.name.trim();
  if (name.length < 2 || name.length > 80) return "Enter your full name (2 to 80 characters).";
  const digits = normalizePhone(input.phone).replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return "Enter a phone number with 10 to 15 digits.";
  const grade = input.grade.trim();
  if (grade.length < 1 || grade.length > 20) return "Enter your grade (up to 20 characters).";
  const section = input.section.trim();
  if (section.length < 1 || section.length > 10) return "Enter your section (up to 10 characters).";
  const branch = input.schoolBranch.trim();
  if (branch.length < 2 || branch.length > 60)
    return "Enter your school branch (2 to 60 characters).";
  return "";
}
