import type { Calculation } from "@/domain/calculation";
import type { EnrichmentResult } from "@/domain/registry";
import type { ListTargetsParams, TargetDetail, TargetPage } from "@/domain/target";
import { apiRequest } from "@/infrastructure/http/api-client";

export function listTargets(params: ListTargetsParams = {}): Promise<TargetPage> {
  return apiRequest<TargetPage>("/targets", { query: { ...params } });
}

export function getTarget(id: string): Promise<TargetDetail> {
  return apiRequest<TargetDetail>(`/targets/${id}`);
}

export function recalculateTarget(id: string): Promise<Calculation> {
  return apiRequest<Calculation>(`/targets/${id}/recalculate`, { method: "POST" });
}

export function enrichTarget(id: string, simulateOutage = false): Promise<EnrichmentResult> {
  return apiRequest<EnrichmentResult>(`/targets/${id}/enrich`, {
    method: "POST",
    query: simulateOutage ? { fail: "true" } : undefined,
  });
}

export function listTargetCalculations(id: string): Promise<Calculation[]> {
  return apiRequest<Calculation[]>(`/targets/${id}/calculations`);
}
