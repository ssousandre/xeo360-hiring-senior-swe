"use client";

import { useEffect } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/trpc/client";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function ResponsePage() {
  const params = useParams<{ responseId: string }>();
  const responseId = params.responseId;

  const {
    data: response,
    isLoading,
    error,
  } = api.llmResponses.getById.useQuery(
    { id: responseId },
    { enabled: Boolean(responseId) },
  );

  useEffect(() => {
    if (error) {
      toast.error("Unable to load this response.", {
        id: `response-detail-error-${responseId}`,
      });
    }
  }, [error, responseId]);

  if (isLoading) return <div className="exercise-card">Loading...</div>;
  if (error || !response)
    return <div className="exercise-card">Response not found.</div>;

  const questionText = response.question?.question ?? "Question unavailable";

  return (
    <div className="exercise-shell">
      <aside className="exercise-sidebar">
        <div className="exercise-brand">
          <div className="exercise-brand-mark">X</div>
          <div className="exercise-brand-copy">
            <strong>XEO 360</strong>
            <span>Exercise Workspace</span>
          </div>
        </div>
      </aside>

      <main className="exercise-main">
        <header className="exercise-topbar">
          <div className="exercise-topbar-copy">
            <div className="exercise-breadcrumbs">
              <Link href="/">Dashboard / Response Explorer</Link> / {responseId}
            </div>
            <h1>Response detail</h1>
            <p>{questionText}</p>
          </div>
        </header>

        <section className="exercise-card context-card">
          <div className="section-kicker">Question</div>
          {questionText}
        </section>

        <section className="exercise-card context-card">
          <div className="section-kicker">
            {response.provider} · {response.model}
          </div>
          {response.outputText}
        </section>

        <section className="exercise-card context-card">
          <div className="section-kicker">Citations</div>
          {response.citations && response.citations.length === 0 ? (
            <p>No citations found.</p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: "18px" }}>
              {response.citations?.map((citation, index) => (
                <li key={citation.id ?? `${citation.url}-${index}`}>
                  <a
                    href={citation.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "var(--primary)" }}
                  >
                    {citation.title ?? citation.url}
                  </a>
                  {citation.snippet && <p>{citation.snippet}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="exercise-card context-card">
          <div className="section-kicker">Run metadata</div>
          Status: {response.runStatus} · Completed:{" "}
          {response.completedAt
            ? new Date(response.completedAt).toLocaleDateString()
            : "In progress"}
        </section>
      </main>
    </div>
  );
}
