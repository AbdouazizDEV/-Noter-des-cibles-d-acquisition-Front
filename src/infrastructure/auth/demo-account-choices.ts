export const DEMO_ACCOUNT_CHOICES = [
  { id: "horus", displayName: "Analyste Horus", entityName: "Horus" },
  { id: "strong", displayName: "Analyste Strong", entityName: "Strong" },
] as const;

export type DemoAccountId = (typeof DEMO_ACCOUNT_CHOICES)[number]["id"];

export function isDemoAccountId(value: string | undefined): value is DemoAccountId {
  return DEMO_ACCOUNT_CHOICES.some((account) => account.id === value);
}
