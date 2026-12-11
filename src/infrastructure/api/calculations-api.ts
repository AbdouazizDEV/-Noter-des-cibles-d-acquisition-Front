import type { Calculation, ReplayResult } from "@/domain/calculation";
import { apiRequest } from "@/infrastructure/http/api-client";

export function getCalculation(id: string): Promise<Calculation> {
  return apiRequest<Calculation>(`/calculations/${id}`);
}

export function replayCalculation(id: string): Promise<ReplayResult> {
  return apiRequest<ReplayResult>(`/calculations/${id}/replay`, { method: "POST" });
}
