import { ScoringRunArtifactSchema } from "./types.js";
import apple from "./artifacts/run_2026_04_01_apple.json" with { type: "json" };
import nike from "./artifacts/run_2026_04_02_nike.json" with { type: "json" };

export const scoringRunArtifacts = [apple, nike].map((artifact) =>
  ScoringRunArtifactSchema.parse(artifact),
);
