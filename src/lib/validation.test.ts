import { describe, expect, it } from "vitest";
import { cleanName, nameError } from "./validation";

describe("nameError", () => {
  it("accepts English names", () => {
    for (const n of ["Ali", "Mary Jane", "O'Brien", "Jean-Luc"]) expect(nameError(n)).toBeNull();
  });
  it("rejects non-English letters, digits and symbols", () => {
    for (const n of ["علی", "Ali1", "Ali_", "Émile", "Ali 😀"]) expect(nameError(n)).not.toBeNull();
  });
  it("rejects too short, too long and stray separators", () => {
    for (const n of ["A", "A".repeat(31), "-Ali", "Ali-", "Ali  Reza".replace("  ", " -")]) expect(nameError(n)).not.toBeNull();
  });
  it("cleanName trims and collapses spaces", () => expect(cleanName("  Ali   Reza ")).toBe("Ali Reza"));
});
