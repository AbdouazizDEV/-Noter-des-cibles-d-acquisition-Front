import type { ComparisonRule } from "@/domain/scoring";
import type { RegistryFieldName, TargetFields } from "@/domain/target";
import { ApiError } from "@/infrastructure/http/api-error";

export const TARGET_FIELD_LABELS: Record<keyof TargetFields, string> = {
  revenue: "Chiffre d'affaires",
  employeeCount: "Effectif",
  nafCode: "Code NAF",
  region: "Région",
  netIncome: "Résultat net",
};

export const REGISTRY_FIELD_LABELS: Record<RegistryFieldName, string> = {
  employeeCount: "Effectif",
  netIncome: "Résultat net",
};

const DATE_FORMAT = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});

const NUMBER_FORMAT = new Intl.NumberFormat("fr-FR");

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const details = error.details.filter((detail) => detail !== error.message);
    return details.length > 0 ? `${error.message} ${details.join(" ")}` : error.message;
  }
  return "Le serveur est injoignable.";
}

export function formatDateTime(value: string | null): string {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return DATE_FORMAT.format(date);
}

export function formatFieldValue(value: string | null): string {
  if (value === null || value.trim() === "") {
    return "—";
  }
  if (/^-?\d+(\.\d+)?$/.test(value)) {
    return NUMBER_FORMAT.format(Number(value));
  }
  return value;
}

export function formatNumber(value: number): string {
  return NUMBER_FORMAT.format(value);
}

export function formatScoreStatement(
  score: string | null,
  completeness: string | null,
  options?: { registryUnavailable?: boolean },
): string {
  const incomplete = options?.registryUnavailable
    ? ", incomplet parce que le registre est indisponible"
    : "";
  if (score === null && (completeness === null || completeness.trim() === "")) {
    return `Aucun score calculable${incomplete}`;
  }
  const coverage = formatPercent(completeness);
  const head =
    score === null
      ? `Aucun score calculable sur ${coverage} des critères`
      : `${formatPercent(score)} calculé sur ${coverage} des critères`;
  return `${head}${incomplete}`;
}

export function hasRegistryOutage(result: { unavailableWeight: string }): boolean {
  const weight = Number(result.unavailableWeight.replace(",", "."));
  return Number.isFinite(weight) && weight > 0;
}

function formatPercent(value: string | null): string {
  if (value === null || value.trim() === "") {
    return "—";
  }
  const normalized = value.trim().replace(",", ".");
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
    return `${value} %`;
  }
  const [whole, fraction = ""] = normalized.split(".");
  if (fraction === "" || /^0+$/.test(fraction)) {
    return `${whole}\u00A0%`;
  }
  return `${whole},${fraction}\u00A0%`;
}

export function describeRule(rule: ComparisonRule): string {
  switch (rule.type) {
    case "BETWEEN_INCLUSIVE":
      return `Entre ${rule.min} et ${rule.max}, bornes incluses`;
    case "STARTS_WITH_ANY":
      return `Commence par ${rule.prefixes.join(", ")}`;
    case "EQUALS":
      return `Égal à ${rule.expected}`;
    case "GREATER_THAN":
      return `Supérieur à ${rule.threshold}`;
  }
}
