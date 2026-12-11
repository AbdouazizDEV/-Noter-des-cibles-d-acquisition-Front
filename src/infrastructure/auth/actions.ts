"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { CurrentUser } from "@/domain/auth";
import { isDemoAccountId } from "@/infrastructure/auth/demo-account-choices";
import { SESSION_COOKIE, tokenForAccount } from "@/infrastructure/auth/demo-accounts";
import { apiRequest } from "@/infrastructure/http/api-client";
import { ApiError } from "@/infrastructure/http/api-error";

export async function signIn(accountId: string): Promise<{ ok: false; message: string }> {
  const token = tokenForAccount(accountId);
  if (!isDemoAccountId(accountId) || token === null) {
    return { ok: false, message: "Ce compte de démonstration est inconnu." };
  }

  try {
    await apiRequest<CurrentUser>("/auth/me", { token });
  } catch (error) {
    const message = error instanceof ApiError ? error.message : "La connexion a échoué.";
    return { ok: false, message };
  }

  const jar = await cookies();
  jar.set(SESSION_COOKIE, accountId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  redirect("/");
}

export async function signOut(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/connexion");
}
