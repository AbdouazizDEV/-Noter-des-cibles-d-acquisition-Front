export const CRITERION_CODES = [
  "REVENUE",
  "EMPLOYEE_COUNT",
  "NAF_CODE",
  "REGION",
  "NET_INCOME",
] as const;

export type CriterionCode = (typeof CRITERION_CODES)[number];

export type MatchStatus = "MATCH" | "NO_MATCH" | "UNKNOWN" | "UNAVAILABLE";

export type DataOrigin = "CSV" | "REGISTRY";

export type RetrievalStatus = "PRESENT" | "MISSING" | "UNAVAILABLE";

export type ComparisonRule =
  | { type: "BETWEEN_INCLUSIVE"; min: string; max: string }
  | { type: "STARTS_WITH_ANY"; prefixes: string[] }
  | { type: "EQUALS"; expected: string }
  | { type: "GREATER_THAN"; threshold: string };

export type ScoringParameter = {
  id: string;
  criterion: CriterionCode;
  weight: string;
  active: boolean;
  rule: ComparisonRule;
  configVersion: number;
  updatedAt: string;
};

export type UpdateScoringParameterInput = {
  weight?: string;
  active?: boolean;
  rule?: ComparisonRule;
};

export const CRITERION_LABELS: Record<CriterionCode, string> = {
  REVENUE: "Chiffre d'affaires",
  EMPLOYEE_COUNT: "Effectif",
  NAF_CODE: "Code NAF",
  REGION: "Région",
  NET_INCOME: "Résultat net",
};

export function criterionLabel(code: string): string {
  if (isCriterionCode(code)) {
    return CRITERION_LABELS[code];
  }
  return code;
}

function isCriterionCode(code: string): code is CriterionCode {
  return (CRITERION_CODES as readonly string[]).includes(code);
}
