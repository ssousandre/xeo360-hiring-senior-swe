"use client";

import { useState } from "react";
import { api } from "@/lib/trpc/client";
import { WorkspacePlaceholder } from "@/components/WorkspacePlaceholder";

export default function HomePage() {
  const [selectedBrandId, setSelectedBrandId] = useState<string>("");
  const [selectedProfileId, setSelectedProfileId] = useState<string>("");

  const { data: brands, isLoading: brandsLoading } = api.brands.list.useQuery();
  const { data: profiles, isLoading: profilesLoading } =
    api.brands.getProfiles.useQuery(
      { brandId: selectedBrandId },
      { enabled: selectedBrandId.length > 0 },
    );

  function handleSelectBrand(id: string) {
    setSelectedBrandId(id);
    setSelectedProfileId("");
  }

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

        <div className="exercise-sidebar-footer">
          <strong>Context first</strong>
          <p>
            Start by selecting a brand and brand profile. The rest of the
            product flow should build from that context.
          </p>
        </div>
      </aside>

      <main className="exercise-main">
        <header className="exercise-topbar">
          <div className="exercise-topbar-copy">
            <div className="exercise-breadcrumbs">
              Dashboard / Response Explorer
            </div>
            <h1>LLM response explorer</h1>
            <p>
              A lightweight slice of the XEO 360 workspace. Select a brand and
              brand profile to establish context.
            </p>
          </div>
        </header>

        <section className="exercise-card context-card">
          <div className="context-card-header">
            <div>
              <div className="section-kicker">Active context</div>
              <h2>Brand selection</h2>
              <p>
                This mirrors the stable entry point in the main app: the user
                first chooses a brand, then a brand profile.
              </p>
            </div>
          </div>

          <div className="context-grid">
            <div className="context-field">
              <label htmlFor="brand-select">Brand</label>
              <select
                id="brand-select"
                className="context-select"
                value={selectedBrandId}
                onChange={(event) => handleSelectBrand(event.target.value)}
                disabled={brandsLoading}
              >
                <option value="">
                  {brandsLoading ? "Loading brands..." : "Select brand"}
                </option>
                {brands?.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name} · {brand.category}
                  </option>
                ))}
              </select>
            </div>

            <div className="context-field">
              <label htmlFor="profile-select">Brand profile</label>
              <select
                id="profile-select"
                className="context-select"
                value={selectedProfileId}
                onChange={(event) => setSelectedProfileId(event.target.value)}
                disabled={!selectedBrandId || profilesLoading}
              >
                <option value="">
                  {!selectedBrandId
                    ? "Select brand first"
                    : profilesLoading
                      ? "Loading profiles..."
                      : "Select brand profile"}
                </option>
                {profiles?.map((profile) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.label} · {profile.market}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="context-hint">
            This is the stable entry point for the rest of the workspace.
          </div>
        </section>

        <WorkspacePlaceholder
          brandId={selectedBrandId || null}
          brandProfileId={selectedProfileId || null}
        />
      </main>
    </div>
  );
}
