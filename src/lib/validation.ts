// Shared by the API routes and the forms. Names are English only (A to Z), single field.
export const NAME_MIN = 2;
export const NAME_MAX = 30;
const NAME_RE = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;

export const cleanName = (raw: unknown) => String(raw ?? "").trim().replace(/\s+/g, " ");

export function nameError(name: string): string | null {
  if (name.length < NAME_MIN) return `Name must be at least ${NAME_MIN} letters`;
  if (name.length > NAME_MAX) return `Name must be at most ${NAME_MAX} characters`;
  if (!NAME_RE.test(name)) return "Use English letters only. Spaces, hyphens and apostrophes are fine between letters.";
  return null;
}
