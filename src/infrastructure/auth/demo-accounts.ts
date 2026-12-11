import { isDemoAccountId, type DemoAccountId } from "@/infrastructure/auth/demo-account-choices";

export const SESSION_COOKIE = "demo-account";

const TOKENS: Record<DemoAccountId, string> = {
  horus: "horus-token",
  strong: "strong-token",
};

export function tokenForAccount(value: string | undefined): string | null {
  if (!isDemoAccountId(value)) {
    return null;
  }
  return TOKENS[value];
}
