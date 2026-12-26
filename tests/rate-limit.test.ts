import { describe, expect, it } from "vitest";

import { createRateLimiter } from "@/lib/rate-limit";

describe("createRateLimiter", () => {
  it("limits one address per hour without touching the others", () => {
    let t = 0;
    const allow = createRateLimiter({ perHour: 2, perDay: 100, now: () => t });
    expect([allow("a"), allow("a"), allow("a")]).toEqual([true, true, false]);
    expect(allow("b")).toBe(true);
    t = 3_600_001;
    expect(allow("a")).toBe(true);
  });

  it("limits everyone per day", () => {
    let t = 0;
    const allow = createRateLimiter({ perHour: 100, perDay: 2, now: () => t });
    expect([allow("a"), allow("b"), allow("c")]).toEqual([true, true, false]);
    t = 24 * 3_600_000 + 1;
    expect(allow("c")).toBe(true);
  });
});
