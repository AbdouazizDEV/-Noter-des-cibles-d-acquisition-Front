import type { RegistryCompany } from "@/domain/registry";
import { apiRequest } from "@/infrastructure/http/api-client";

export function lookupRegistry(siren: string, simulateOutage = false): Promise<RegistryCompany> {
  return apiRequest<RegistryCompany>(`/registre/${encodeURIComponent(siren)}`, {
    auth: false,
    query: simulateOutage ? { fail: "true" } : undefined,
  });
}
