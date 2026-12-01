import { expect, it } from "vitest";
import { streakFrom } from "./goal";

it("counts consecutive days ending today", () => expect(streakFrom(new Set(["2026-12-01", "2026-11-30", "2026-11-29"]), "2026-12-01")).toBe(3));
it("keeps the streak alive until tomorrow", () => expect(streakFrom(new Set(["2026-11-30", "2026-11-29"]), "2026-12-01")).toBe(2));
it("breaks after a missed day", () => expect(streakFrom(new Set(["2026-11-28"]), "2026-12-01")).toBe(0));
