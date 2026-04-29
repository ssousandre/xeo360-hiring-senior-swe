import { describe, expect, it } from "vitest";
import { llmResponsesService } from "./service.js";

describe("llmResponsesService", () => {
  it("returns response summaries for a valid scoring run id", () => {
    const responses = llmResponsesService.listByRunId("run_2026_04_01_apple");

    expect(responses.success).toBeTruthy();
    const data = responses.success ? responses.data : null;
    expect(data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          scoringRunId: "run_2026_04_01_apple",
          brandName: "Apple",
          llmProvider: expect.any(String),
          llmModel: expect.any(String),
          citationCount: expect.any(Number),
        }),
      ]),
    );
  });

  it("returns RUN_NOT_FOUND for an unknown scoring run id", () => {
    const responses = llmResponsesService.listByRunId("run_missing");

    expect(responses.success).toBeFalsy();
    const error = responses.success ? null : responses.error;
    expect(error).toEqual("RUN_NOT_FOUND");
  });

  it("returns response detail for a valid response id", () => {
    const response = llmResponsesService.getById("resp_apple_watch_ultra");

    expect(response.success).toBeTruthy();
    const data = response.success ? response.data : null;
    expect(data).toEqual(
      expect.objectContaining({
        id: "resp_apple_watch_ultra",
        runId: "run_2026_04_01_apple",
        provider: expect.any(String),
        model: expect.any(String),
        outputText: expect.any(String),
        runStatus: "COMPLETED",
      }),
    );
  });

  it("normalises nested response citations from the Apple artifact", () => {
    const response = llmResponsesService.getById("resp_apple_watch_ultra");

    expect(response).not.toBeNull();
    expect(response.success).toBeTruthy();
    const data = response.success ? response.data : null;

    expect(data?.citations?.length).toBeGreaterThan(0);
    expect(data?.citations?.[0]).toEqual(
      expect.objectContaining({
        url: expect.any(String),
      }),
    );
  });

  it("normalises top-level citations from the Nike artifact", () => {
    const response = llmResponsesService.getById("resp_nike_race_day");

    expect(response).not.toBeNull();
    expect(response.success).toBeTruthy();
    const data = response.success ? response.data : null;

    expect(data?.citations?.length).toBeGreaterThan(0);
    expect(data?.citations?.[0]).toEqual(
      expect.objectContaining({
        url: expect.any(String),
      }),
    );
  });

  it("handles a broken questionId without crashing", () => {
    const response = llmResponsesService.getById("resp_nike_running_shoes");

    expect(response).not.toBeNull();
    expect(response.success).toBeTruthy();
    const data = response.success ? response.data : null;

    expect(data).toEqual(
      expect.objectContaining({
        id: "resp_nike_running_shoes",
        question: null,
      }),
    );
  });

  it("includes broken-question responses in run response summaries", () => {
    const responses = llmResponsesService.listByRunId("run_2026_04_02_nike");

    expect(responses.success).toBeTruthy();
    const data = responses.success ? responses.data : null;

    expect(data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: "resp_nike_running_shoes",
          question: "Question unavailable",
        }),
      ]),
    );
  });

  it("returns RESPONSE_NOT_FOUND for an unknown response id", () => {
    const response = llmResponsesService.getById("resp_missing");

    expect(response.success).toBeFalsy();
    const error = response.success ? null : response.error;
    expect(error).toEqual("RESPONSE_NOT_FOUND");
  });
});
