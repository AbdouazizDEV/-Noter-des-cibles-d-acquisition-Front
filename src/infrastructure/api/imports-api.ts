import type { ImportResult } from "@/domain/import-result";
import { apiRequest } from "@/infrastructure/http/api-client";

export function importTargets(file: File): Promise<ImportResult> {
  const body = new FormData();
  body.append("file", file);
  return apiRequest<ImportResult>("/targets/import", { method: "POST", body });
}
