# REVIEW.md

## Overview

This document covers the issues identified in the original codebase, ranked by severity. Each issue includes what the problem is, why it matters, and how it was addressed or should be addressed in production.

---

## Issue 1 — Inconsistent citation structure across artifacts (HIGH)

**What:** The two artifact files use different citation formats. The Apple artifact nests citations inside each response object. The Nike artifact places citations in a flat top-level array with a `responseId` foreign key. The field names also differ (Apple citations have only `url`; the schema implied `id`, `title`, and `snippet` which are absent).

**Why it matters:** Any consumer that assumes a single citation format will silently produce incorrect results for one of the two formats — either missing citations entirely or crashing. This is the kind of inconsistency that is easy to miss in development (where you test against one artifact) and hard to diagnose in production.

**Resolution:** Citations are normalised at the service layer in `normaliseCitations()`. The function checks for the nested format first and falls back to the top-level array. The output type is always `Citation[]` regardless of source. The schema was updated to accommodate both formats.

**Production recommendation:** Artifacts should include a `schemaVersion` field. The ingestion layer should validate against the expected schema at write time and reject malformed artifacts to a dead letter queue rather than absorbing inconsistencies at read time.

---

## Issue 2 — Broken questionId reference in Nike artifact (HIGH)

**What:** The response `resp_nike_running_shoes` references `questionId: "run_question_missing"` — a question that does not exist in the artifact's `questions` array.

**Why it matters:** A naive `.find()` without a null check would return `undefined` and propagate silently through the system, potentially causing a runtime crash or returning corrupt data to the client.

**Resolution:** Both `listByRunId` and `getById` handle missing questions explicitly. `listByRunId` returns `"Question unavailable"` as the question text so the response remains visible in the list. `getById` returns `question: null` and the frontend renders `"Question unavailable"` as a fallback. The response is never silently dropped.

**Production recommendation:** This indicates a data integrity issue upstream — either the question was deleted after the run completed, or the response was written with an incorrect reference. Both cases should emit a structured log event so the issue is visible in monitoring.

---

## Issue 3 — Mixed API patterns: tRPC and raw Express (MEDIUM)

**What:** The original codebase used tRPC for the brands domain but raw Express routes for scoring runs and LLM responses (`src/routes/scoringRuns.ts`, `src/routes/llmResponses.ts`). There was no technical reason for the split.

**Why it matters:** The raw Express routes had no Zod input validation, no type safety on query parameters (`String(brandId ?? "")` is not a real validation), and no shared types with the frontend. This created two separate API patterns in the same codebase, increasing cognitive overhead and making it easy to accidentally bypass the type safety that tRPC provides.

**Resolution:** The raw Express routes were removed. Scoring runs and LLM responses are now tRPC procedures, consistent with the brands domain. The only remaining Express route is `/health`, which is appropriate as an infrastructure endpoint.

---

## Issue 4 — Type duplication between API and web (MEDIUM)

**What:** The original `apps/web/src/lib/api.ts` manually redefined types (`LlmResponseSummary`, `ScoringRunSummary`) that were also defined in the API layer. These definitions had subtle differences and were not kept in sync.

**Why it matters:** With tRPC, the entire point is that the server's type definitions are shared with the client automatically via the `AppRouter` type. Manually redefining types alongside tRPC defeats this and creates a drift risk — a change to the server type will not produce a compile error on the client if the client has its own copy.

**Resolution:** Frontend components use types inferred directly from tRPC query results. No manual type duplication exists in the submission.

---

## Issue 5 — No error handling on Express routes (MEDIUM)

**What:** The original raw Express routes for scoring runs and LLM responses had no error handling. A missing `brandId` parameter would result in an empty response with a 200 status rather than a meaningful error. There were no `try/catch` blocks and no typed error responses.

**Why it matters:** Silent failures are harder to debug than explicit ones. A 200 with an empty body is indistinguishable from a legitimate empty result on the client side.

**Resolution:** tRPC procedures return typed `TRPCError` with appropriate HTTP codes (`NOT_FOUND`, `INTERNAL_SERVER_ERROR`). The `ServiceResult` discriminated union ensures error cases are handled explicitly at the router boundary before a response is returned.
