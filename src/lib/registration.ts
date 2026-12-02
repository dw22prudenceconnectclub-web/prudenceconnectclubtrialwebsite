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

export type DocumentKind = "photo" | "id-card";
export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;
const photoTypes = ["image/jpeg", "image/png", "image/webp"];
const idTypes = [...photoTypes, "application/pdf"];
const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

/** Checks a chosen file before upload. The storage bucket enforces the same limits on the server. */
export function documentProblem(file: { type: string; size: number }, kind: DocumentKind): string {
  const allowed = kind === "photo" ? photoTypes : idTypes;
  if (!allowed.includes(file.type))
    return kind === "photo"
      ? "The photo must be a JPG, PNG or WebP image."
      : "The ID card must be a JPG, PNG or WebP image, or a PDF.";
  if (file.size <= 0) return "That file is empty.";
  if (file.size > MAX_DOCUMENT_BYTES) return "Files can be at most 5 MB.";
  return "";
}

export function documentExtension(type: string) {
  return extensions[type] ?? "bin";
}
