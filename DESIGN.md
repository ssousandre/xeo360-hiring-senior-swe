# DESIGN.md

## Overview

This document covers the key design decisions made during implementation, the tradeoffs involved, and what I would do differently or extend with more time.

---

## Module Structure

The API is organised into three domain modules, each owning its own `types.ts`, `data.ts`, `service.ts`, and `router.ts`:

```
src/modules/
  brands/          # existing — untouched except adding types.ts
  scoringRuns/     # new — run metadata and artifact ingestion
  llmResponses/    # new — response summaries and detail
src/trpc/
  root.ts          # merges all three routers
```

The existing raw Express routes for scoring runs and LLM responses were replaced with tRPC procedures to make the API consistent. The only remaining Express route is `/health`, which is appropriate as a non-domain infrastructure endpoint.

---

## Data Flow

Artifacts (JSON files) are the source of truth for scoring run data. They are loaded and validated at module initialisation time via Zod schemas, rather than lazily on each request. This means a malformed artifact will fail loudly at startup rather than silently at runtime.

```
JSON artifact → Zod parse → in-memory array → service layer → tRPC router → frontend
```

The service layer is the only place that reads artifact data. Routers do not touch data directly.

---

## Citation Normalisation

The two provided artifacts use inconsistent citation structures:

- **Apple format:** citations are nested inside each response object
- **Nike format:** citations are a flat top-level array with a `responseId` foreign key

This is normalised at the service layer in `normaliseCitations()`, which checks for the nested format first and falls back to the top-level array. The output is always `Citation[]` regardless of the source format — callers never see the inconsistency.

This is a deliberate containment decision: the inconsistency is an upstream data quality problem, and absorbing it at the service boundary means it cannot propagate into the router, the frontend, or any future consumers.

In production, this would be addressed differently — see the Production Considerations section below.

---

## Error Handling: ServiceResult Pattern

Services return a discriminated union rather than throwing:

```typescript
type ServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: "BRAND_NOT_FOUND" | "PROFILE_NOT_FOUND" | ... }
```

This makes error handling explicit and compiler-enforced. A router cannot access `result.data` without first checking `result.success` — the type system prevents the omission. Errors are then mapped to appropriate tRPC error codes at the router boundary:

- `PROFILE_NOT_FOUND` / `RUN_NOT_FOUND` / `RESPONSE_NOT_FOUND` → `NOT_FOUND` (bad input)
- `BRAND_NOT_FOUND` → `INTERNAL_SERVER_ERROR` (data integrity issue — the caller did nothing wrong)

---

## Broken questionId Handling

The Nike artifact contains a response (`resp_nike_running_shoes`) with `questionId: "run_question_missing"` — a question that does not exist in the artifact's `questions` array.

This is handled gracefully in both service methods:

- `listByRunId`: the response is included in results with `question: "Question unavailable"` — it is not silently dropped
- `getById`: the response is returned with `question: null`

The decision to include rather than exclude these responses is deliberate: dropping data silently would be harder to detect and debug than surfacing it with a clear fallback value.

---

## Frontend State Management

State is managed locally in `WorkspacePlaceholder` using `useState`. A `useEffect` resets `selectedRunId` when `brandId` or `brandProfileId` changes, preventing stale run selection when the user switches brand context.

Error states are surfaced via toast notifications (non-blocking) in addition to inline fallback UI, so the user always has context about what went wrong without losing the ability to interact with the rest of the page.

---

## Tradeoffs Made Within the Timebox

- **No pagination:** run and response lists are returned in full. Acceptable for the current data volume but would need addressing at scale.
- **No server-side caching:** artifacts are already held in memory at the API layer, so reads are fast. Client-side caching is handled by React Query with a 60-second `staleTime`. A more explicit server-side cache would only be relevant if the data source were a database or external service.
- **No input sanitisation beyond Zod:** tRPC + Zod handles type safety but there is no additional sanitisation layer. Acceptable for this scope.
- **Single commit:** due to a git incident during development, the submission has a single commit rather than structured history. The code itself reflects the intended progression.

---

## What I Would Do Next

**With an extra day:**

- Add pagination to `listByRunId` and `listByBrandProfileId`
- Add a `getById` to `scoringRunsRouter` for run detail (questions list, metadata)
- Move the sidebar into a shared layout component so it doesn't need to be duplicated on the detail page
- Add loading skeletons instead of text-only loading states

**Production considerations:**

_Schema versioning:_ The citation format inconsistency reveals a lack of artifact schema versioning. In production, artifacts should include a `schemaVersion` field, and the ingestion layer should route to the appropriate parser per version rather than patching inconsistencies inline.

_Validation at ingestion:_ Artifacts should be validated at write time (when they are produced by the LLM pipeline), not at read time. A malformed artifact should be rejected and routed to a dead letter queue for inspection, not silently handled by the consumer.

_Observability:_ The `normaliseCitations` fallback logic and the broken `questionId` handler should emit structured log events so these data quality issues are visible in production monitoring rather than silently absorbed.

_Database:_ In production, artifact data would live in PostgreSQL rather than flat JSON files. The current service layer abstracts data access cleanly enough that swapping the data source would not require changes to routers or types.
