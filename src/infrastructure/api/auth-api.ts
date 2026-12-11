import type { CurrentUser } from "@/domain/auth";
import { apiRequest } from "@/infrastructure/http/api-client";

export function getCurrentUser(): Promise<CurrentUser> {
  return apiRequest<CurrentUser>("/auth/me");
}
