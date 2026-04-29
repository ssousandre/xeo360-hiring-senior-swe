import { LlmResponse, Question } from "../scoringRuns/types.js";

export type ServiceResult<T> =
  | { success: true; data: T }
  | {
      success: false;
      error:
        | "RUN_NOT_FOUND"
        | "BRAND_NOT_FOUND"
        | "PROFILE_NOT_FOUND"
        | "RESPONSE_NOT_FOUND";
    };

export type LlmResponseDetail = Omit<LlmResponse, "questionId"> & {
  question: Question | null;
  runId: string;
  runStatus: "COMPLETED" | "PROCESSING";
  completedAt: string | null | undefined;
};
