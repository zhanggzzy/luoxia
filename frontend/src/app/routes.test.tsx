import { describe, expect, it } from "vitest";

import { appRoutes } from "./routes";

describe("appRoutes", () => {
  it("includes manual and stats routes", () => {
    const paths = appRoutes.map((route) => route.path);
    expect(paths).toContain("/manual");
    expect(paths).toContain("/stats");
  });
});
