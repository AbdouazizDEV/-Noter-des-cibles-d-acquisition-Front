let accessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  const normalized = token?.trim() ?? "";
  accessToken = normalized === "" ? null : normalized;
}

export function getAccessToken(): string | null {
  return accessToken;
}
