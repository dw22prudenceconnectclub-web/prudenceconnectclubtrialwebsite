/** Matches the sign-up form and the backend minimum. 72 is the bcrypt limit the auth service enforces. */
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 72;

/**
 * Returns a message describing the first problem with a new password, or "" when it is acceptable.
 * Pass `current` when changing a password so reusing the exposed one is rejected.
 */
export function passwordProblem(next: string, confirm: string, current?: string): string {
  if (next.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (next.length > MAX_PASSWORD_LENGTH) return `Use at most ${MAX_PASSWORD_LENGTH} characters.`;
  if (current !== undefined && next === current)
    return "Choose a password that is different from your current one.";
  if (next !== confirm) return "The two new passwords do not match.";
  return "";
}
