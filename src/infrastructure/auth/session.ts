import "server-only";

import { cookies } from "next/headers";
import type { CurrentUser } from "@/domain/auth";
import { isDemoAccountId, type DemoAccountId } from "@/infrastructure/auth/demo-account-choices";
import { SESSION_COOKIE, tokenForAccount } from "@/infrastructure/auth/demo-accounts";
import { apiRequest } from "@/infrastructure/http/api-client";
import { ApiError } from "@/infrastructure/http/api-error";

export type SessionState =
  | { status: "anonymous" }
  | { status: "ready"; user: CurrentUser }
  | { status: "error"; message: string };

export async function readAccountId(): Promise<DemoAccountId | null> {
  const jar = await cookies();
  const value = jar.get(SESSION_COOKIE)?.value;
  return isDemoAccountId(value) ? value : null;
}

export async function readSession(): Promise<SessionState> {
  const accountId = await readAccountId();
  const token = tokenForAccount(accountId ?? undefined);
  if (!token) {
    return { status: "anonymous" };
  }

  try {
    const user = await apiRequest<CurrentUser>("/auth/me", { token });
    return { status: "ready", user };
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 404)) {
      return { status: "anonymous" };
    }
    const message = error instanceof ApiError ? error.message : "Le serveur est injoignable.";
    return { status: "error", message };
  }
}
