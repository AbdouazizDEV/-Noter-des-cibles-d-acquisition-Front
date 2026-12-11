import type { DataOrigin, MatchStatus } from "@/domain/scoring";

export type EvaluatedCriterion = {
  criterion: string;
  value: string | null;
  status: MatchStatus;
  weight: string;
  origin: DataOrigin | null;
  sourceDate: string | null;
};

export type ScoreResult = {
  score: string | null;
  completeness: string;
  totalWeight: string;
  knownWeight: string;
  unknownWeight: string;
  unavailableWeight: string;
  matchedWeight: string;
  calculable: boolean;
  reason: string | null;
  evaluatedCriteria: EvaluatedCriterion[];
};

export type Calculation = ScoreResult & {
  id: string;
  targetId: string;
  parametersVersion: number;
  calculatedAt: string;
};

export type ReplayResult = {
  calculation: Calculation;
  replayed: ScoreResult;
};
