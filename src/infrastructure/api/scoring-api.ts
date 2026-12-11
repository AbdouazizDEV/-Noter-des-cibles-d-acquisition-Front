import type { ScoringParameter, UpdateScoringParameterInput } from "@/domain/scoring";
import { apiRequest } from "@/infrastructure/http/api-client";

export function listScoringParameters(): Promise<ScoringParameter[]> {
  return apiRequest<ScoringParameter[]>("/scoring-parameters");
}

export function updateScoringParameter(
  id: string,
  input: UpdateScoringParameterInput,
): Promise<ScoringParameter> {
  return apiRequest<ScoringParameter>(`/scoring-parameters/${id}`, {
    method: "PATCH",
    body: input,
  });
}
