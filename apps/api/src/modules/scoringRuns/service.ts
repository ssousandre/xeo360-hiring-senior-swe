import type { ScoringRunSummary, ServiceResult } from "./types.js";
import { scoringRunArtifacts } from "./data.js";
import { brandProfiles, brands } from "../brands/data.js";

export const scoringRunsService = {
  listByBrandProfileId: (
    brandProfileId: string,
  ): ServiceResult<ScoringRunSummary[]> => {
    const brandProfile = brandProfiles.find((p) => p.id === brandProfileId);
    if (!brandProfile) return { success: false, error: "PROFILE_NOT_FOUND" };

    const brand = brands.find((p) => p.id === brandProfile.brandId);
    if (!brand) return { success: false, error: "BRAND_NOT_FOUND" };
    const runs = scoringRunArtifacts.filter(
      (r) => r.run.brandProfileId === brandProfile.id,
    );

    return {
      success: true,
      data: runs.map((a) => ({
        id: a.run.id,
        brandName: brand.name,
        profileLabel: brandProfile.label,
        market: brandProfile.market,
        status: a.run.status,
        completedAt: a.run.completedAt,
        responseCount: a.responses.length,
      })),
    };
  },
};
