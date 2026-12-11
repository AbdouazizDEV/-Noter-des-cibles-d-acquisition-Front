import type { Page } from "@/domain/pagination";
import type { DataOrigin, RetrievalStatus } from "@/domain/scoring";

export type TargetSortField = "score" | "completeness" | "name" | "createdAt";

export type SortDirection = "asc" | "desc";

export type ListTargetsParams = {
  page?: number;
  limit?: number;
  sort?: TargetSortField;
  direction?: SortDirection;
  search?: string;
};

export type TargetField = {
  value: string | null;
  origin: DataOrigin | null;
  obtainedAt: string | null;
  retrievalStatus: RetrievalStatus;
};

export type TargetSummary = {
  id: string;
  siren: string;
  name: string;
  latestScore: string | null;
  latestCompleteness: string | null;
  latestCalculatedAt: string | null;
  registryUnavailable?: boolean;
};

export type TargetFields = {
  revenue: TargetField;
  employeeCount: TargetField;
  nafCode: TargetField;
  region: TargetField;
  netIncome: TargetField;
};

export type TargetDetail = TargetSummary & {
  fields: TargetFields;
};

export type TargetPage = Page<TargetSummary>;

export type RegistryFieldName = "employeeCount" | "netIncome";
