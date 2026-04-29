import { scoringRunArtifacts } from "../scoringRuns/data.js";
import {
  Citation,
  LlmResponseSummary,
  ScoringRunArtifact,
} from "../scoringRuns/types.js";
import { brandProfiles, brands } from "../brands/data.js";
import { LlmResponseDetail, ServiceResult } from "./types.js";

function normaliseCitations(
  run: ScoringRunArtifact,
  responseId: string,
): Citation[] {
  // Apple format — citations nested on each response
  const response = run.responses.find((r) => r.id === responseId);
  if (response?.citations) {
    return response.citations;
  }

  // Nike format — citations at top level with responseId reference
  if (run.citations) {
    return run.citations
      .filter((c) => c.responseId === responseId)
      .map(({ responseId: _, ...citation }) => citation); // strip the responseId field
  }

  return [];
}

export const llmResponsesService = {
  listByRunId: (scoringRunId: string): ServiceResult<LlmResponseSummary[]> => {
    const run = scoringRunArtifacts.find((r) => r.run.id === scoringRunId);
    if (!run) {
      return { success: false, error: "RUN_NOT_FOUND" };
    }

    const brandProfile = brandProfiles.find(
      (p) => p.id === run.run.brandProfileId,
    );
    if (!brandProfile) return { success: false, error: "PROFILE_NOT_FOUND" };

    const brand = brands.find((b) => b.id === brandProfile.brandId);
    if (!brand) return { success: false, error: "BRAND_NOT_FOUND" };

    const data: LlmResponseSummary[] = run.responses.map((response) => {
      const question = run.questions.find((q) => q.id === response.questionId);

      return {
        id: response.id,
        scoringRunId: run.run.id,
        brandName: brand.name,
        question: question?.question ?? "Question unavailable",
        llmProvider: response.provider,
        llmModel: response.model,
        citationCount: normaliseCitations(run, response.id).length,
        runCompletedAt: run.run.completedAt,
      };
    });

    return { success: true, data };
  },
  getById: (responseId: string): ServiceResult<LlmResponseDetail> => {
    for (const run of scoringRunArtifacts) {
      const response = run.responses.find((r) => r.id === responseId);
      if (response) {
        const question = run.questions.find(
          (q) => q.id === response.questionId,
        );

        return {
          success: true,
          data: {
            id: response.id,
            runId: run.run.id,
            runStatus: run.run.status,
            question: question ?? null,
            provider: response.provider,
            model: response.model,
            outputText: response.outputText,
            citations: normaliseCitations(run, response.id),
            completedAt: run.run.completedAt,
          },
        };
      }
    }
    return { success: false, error: "RESPONSE_NOT_FOUND" };
  },
};
