"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/trpc/client";
import Link from "next/link";
import toast from "react-hot-toast";

type WorkspacePlaceholderProps = {
  brandId: string | null;
  brandProfileId: string | null;
};

export function WorkspacePlaceholder({
  brandId,
  brandProfileId,
}: WorkspacePlaceholderProps) {
  const [selectedRunId, setSelectedRunId] = useState<string>("");

  useEffect(() => {
    setSelectedRunId("");
  }, [brandId, brandProfileId]);

  const {
    data: runs,
    isLoading: runsLoading,
    error: runsError,
  } = api.scoringRuns.listByBrandProfileId.useQuery(
    { brandProfileId: brandProfileId ?? "" },
    { enabled: !!brandProfileId },
  );

  const {
    data: responses,
    isLoading: responsesLoading,
    error: responsesError,
  } = api.llmResponses.listByRunId.useQuery(
    { scoringRunId: selectedRunId },
    { enabled: selectedRunId.length > 0 },
  );

  useEffect(() => {
    if (runsError) {
      toast.error("Unable to load scoring runs for this profile.", {
        id: "scoring-runs-load-error",
      });
    }
  }, [runsError]);

  useEffect(() => {
    if (responsesError) {
      toast.error("Unable to load responses for this scoring run.", {
        id: "responses-load-error",
      });
    }
  }, [responsesError]);

  const selectedRun = runs?.find((run) => run.id === selectedRunId);

  if (!brandId || !brandProfileId) return null;

  return (
    <section className="exercise-card workspace-placeholder">
      <div className="section-kicker">Scoring runs</div>

      {runsError ? (
        <p className="workspace-placeholder-note">
          Unable to load scoring runs. Please try selecting the profile again.
        </p>
      ) : (
        <select
          className="context-select"
          value={selectedRunId}
          onChange={(e) => setSelectedRunId(e.target.value)}
          disabled={runsLoading || runs?.length === 0}
        >
          <option value="">
            {runsLoading
              ? "Loading runs..."
              : runs?.length === 0
                ? "No scoring runs available"
                : "Select a scoring run"}
          </option>
          {runs?.map((run) => (
            <option key={run.id} value={run.id}>
              {run.completedAt
                ? new Date(run.completedAt).toLocaleDateString()
                : "In progress"}{" "}
              · {run.status} · {run.responseCount} responses
            </option>
          ))}
        </select>
      )}

      {selectedRunId &&
        (responsesLoading ? (
          <p className="workspace-placeholder-note">Loading responses...</p>
        ) : responsesError ? (
          <p className="workspace-placeholder-note">
            Unable to load responses. Please try another scoring run.
          </p>
        ) : (
          <div className="signal-list">
            {responses?.length === 0 && (
              <p className="workspace-placeholder-note">No responses yet</p>
            )}

            {selectedRun?.status === "PROCESSING" && (
              <p className="workspace-placeholder-meta">
                This scoring run is still processing, so responses may be
                incomplete.
              </p>
            )}

            {responses?.map((response) => (
              <Link
                key={response.id}
                href={`/responses/${response.id}`}
                className="signal-item"
              >
                <strong>{response.question}</strong>
                <p>
                  {response.llmProvider} · {response.llmModel} ·{" "}
                  {response.citationCount} citations
                </p>
              </Link>
            ))}
          </div>
        ))}
    </section>
  );
}
