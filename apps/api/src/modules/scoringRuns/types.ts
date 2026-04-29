import { z } from "zod";

const QuestionSchema = z.object({
  id: z.string(),
  question: z.string(), // not "text"
  funnelStage: z.string().optional(),
});

const CitationSchema = z.object({
  url: z.string(),
  id: z.string().optional(),
  title: z.string().optional(),
  snippet: z.string().optional(),
});

const LlmResponseSchema = z.object({
  id: z.string(),
  questionId: z.string(),
  provider: z.string(),
  model: z.string(),
  outputText: z.string(), // not "responseText"
  citations: z.array(CitationSchema).optional(),
});

const ScoringRunSummarySchema = z.object({
  id: z.string(),
  brandName: z.string(),
  profileLabel: z.string(),
  market: z.string(),
  status: z.enum(["COMPLETED", "PROCESSING"]),
  completedAt: z.string().nullable().optional(),
  responseCount: z.number(),
});

const LlmResponseSummarySchema = z.object({
  id: z.string(),
  scoringRunId: z.string(),
  brandName: z.string(),
  question: z.string(),
  llmProvider: z.string(),
  llmModel: z.string(),
  citationCount: z.number(),
  runCompletedAt: z.string().nullable().optional(),
});

export const ScoringRunArtifactSchema = z.object({
  run: z.object({
    id: z.string(),
    brandProfileId: z.string(),
    status: z.enum(["COMPLETED", "PROCESSING"]),
    startedAt: z.string().optional(),
    completedAt: z.string().nullable().optional(),
  }),
  questions: z.array(QuestionSchema),
  responses: z.array(LlmResponseSchema),
  citations: z
    .array(
      CitationSchema.extend({
        responseId: z.string(),
      }),
    )
    .optional(),
});

export type ScoringRunArtifact = z.infer<typeof ScoringRunArtifactSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type LlmResponse = z.infer<typeof LlmResponseSchema>;
export type Citation = z.infer<typeof CitationSchema>;
export type ScoringRunSummary = z.infer<typeof ScoringRunSummarySchema>;
export type LlmResponseSummary = z.infer<typeof LlmResponseSummarySchema>;
export type ServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: "BRAND_NOT_FOUND" | "PROFILE_NOT_FOUND" };
