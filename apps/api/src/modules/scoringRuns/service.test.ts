import { describe, expect, it } from "vitest";
import { scoringRunsService } from "./service.js";

describe("scoringRunsService", () => {
  it("returns scoring runs for a valid brand profile id", () => {
    const runs = scoringRunsService.listByBrandProfileId("profile_apple_uk");

    expect(runs.success).toBeTruthy();
    const data = runs.success ? runs.data : null;

    expect(data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "run_2026_04_01_apple",
          status: "COMPLETED",
        }),
      ]),
    );
  });

  it("returns an empty array when a valid brand profile has no scoring runs", () => {
    const runs = scoringRunsService.listByBrandProfileId("profile_nike_de");

    expect(runs.success).toBeTruthy();
    const data = runs.success ? runs.data : null;
    expect(data).toEqual([]);
  });

  it("returns PROFILE_NOT_FOUND for an unknown brand profile id", () => {
    const runs = scoringRunsService.listByBrandProfileId("profile_missing");

    expect(runs.success).toBeFalsy();
    const data = runs.success ? null : runs.error;
    expect(data).toEqual("PROFILE_NOT_FOUND");
  });

  it("includes run summary metadata needed by the frontend", () => {
    const runs = scoringRunsService.listByBrandProfileId("profile_apple_uk");

    expect(runs.success).toBeTruthy();
    const data = runs.success ? runs.data : null;

    expect(data?.[0]).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        brandName: expect.any(String),
        profileLabel: expect.any(String),
        market: expect.any(String),
        status: expect.any(String),
        responseCount: expect.any(Number),
      }),
    );
  });

  it("handles a processing run with no completedAt value", () => {
    const runs = scoringRunsService.listByBrandProfileId("profile_nike_us");

    expect(runs.success).toBeTruthy();
    const data = runs.success ? runs.data : null;

    expect(data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "run_2026_04_02_nike",
          status: "PROCESSING",
          completedAt: null,
        }),
      ]),
    );
  });
});
