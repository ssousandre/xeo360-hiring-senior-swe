# Senior Software Engineer Take-Home

## Overview

This exercise is designed to evaluate three things:

- your ability to deliver a small feature end-to-end
- your system design and data modeling judgment
- your ability to assess an existing codebase and identify meaningful improvements

The provided repository is a minimal monorepo with a backend and frontend. Your task is to extend it with a small vertical slice and document the decisions you made.

## Timebox

Please spend no more than 4 hours on this exercise.

This is a hard timebox. We do not expect a fully polished production implementation. We care more about scoping, judgment, code quality, and verification than breadth.

If you run out of time, leave clear notes about what you would do next.

## Tooling

You may use coding agents, AI tools, and other developer productivity tools freely. We expect candidates to use modern tooling well.

Using these tools does not lower the bar. We will evaluate the quality of your decisions, verification, and tradeoff reasoning, not the amount of code you typed by hand.

## Repository Structure

This repository is a minimal `pnpm` workspace with Turborepo:

```text
.
├── apps
│   ├── api
│   └── web
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

- `apps/api` contains a small Express API with:
  - a minimal in-memory harness for brands and brand profiles
  - JSON artifacts representing scoring run data, questions, captured responses, and citations
- `apps/web` contains a small Next.js app that already consumes part of the API.

The starter is intentionally small and intentionally imperfect. There is no authentication, database, etc. For the purposes of the exercise, we do not expect you to replace the in-memory harness with production-grade persistence. We do expect you to read the codebase critically, work pragmatically within it, and be explicit about what you would change and why.

## Getting Started

### Requirements

- Node.js 20+
- pnpm 10+

### Install dependencies

```bash
pnpm install
```

### Run the apps

```bash
pnpm dev
```

This will start:

- the API on `http://localhost:8080`
- the web app on `http://localhost:3000`

### Optional: Dev Container

This repository includes a minimal VS Code Dev Container so you do not need to manage local Node.js or `pnpm` versions yourself.

If you use VS Code with the Dev Containers extension installed:

1. Open the repository in VS Code.
2. Run `Dev Containers: Reopen in Container`.
3. Inside the container, run:

```bash
pnpm install
pnpm dev
```

## The Task

Implement the missing run and response exploration flow in the provided monorepo.

The seeded data models a small slice of the product domain:

- brands
- brand profiles
- scoring runs
- questions
- LLM responses
- citations

Brands and brand profiles are served through a tRPC router. Scoring runs, questions, responses, and citations are provided as JSON artifacts that are not perfectly normalized.

The starter exposes brand and brand profile selection backed by tRPC. The scoring run flow, question list flow, and question detail flow are not implemented.

### Required functionality

- Add the backend and frontend pieces needed to support:
  - scoring run selection for the active brand profile
  - question listing for a selected run
  - question detail for a selected captured response
- The question detail view should render:
  - response text
  - provider
  - model
  - question
  - run metadata
  - citations
- Handle missing or malformed data reasonably. The sample data includes some incomplete relationships.
- Add tests for the core behavior you believe is most important.

### Implementation guidance

- Keep the exercise timeboxed and work within the current starter patterns.
- Do not introduce a real database unless you believe it is essential.
- You may add any dependencies you deem necessary (e.g. zod, a validation library, etc.).
- We expect `DESIGN.md` to cover how you would approach the same problem in a production system.

## Deliverables

Please submit your code changes along with the following files:

### `DESIGN.md`

Include:

- the key data model and API design decisions you made
- the main tradeoffs you made due to the timebox
- what you would improve next with an additional day

### `REVIEW.md`

Include:

- the top 5 issues or risks you see in the provided codebase
- a severity or priority ranking for those issues
- commentary that covers at least:
  - testing
  - observability
  - maintainability

Focus on concrete findings from this codebase rather than generic best practices.

## Non-goals

You do not need to implement all of the following unless you believe they are essential to your chosen approach:

- full authentication
- polished production UI
- large refactors
- complete observability infrastructure
- exhaustive test coverage

## What Good Looks Like

We are looking for:

- a working, sensibly scoped implementation
- clear and defensible design decisions
- evidence of verification, not just code generation
- the ability to distinguish critical issues from nice-to-have improvements
- honest communication about tradeoffs, limitations, and next steps

## Submission Notes

- Prefer clarity over completeness.
- Incomplete but well-scoped work is better than broad but shallow work.
- If you intentionally leave something out, say so and explain why.
- Please submit your work as a Git repository link on GitHub, GitLab, or Bitbucket that includes your contribution and the supporting documents requested above.

We may use a follow-up discussion to ask about:

- why you chose your API and data model shape
- what you would improve with more time
- which issues in the codebase you consider most important
- how you verified agent- or AI-assisted changes
