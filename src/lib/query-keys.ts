import type { ListTargetsParams } from "@/domain/target";

export const queryKeys = {
  currentUser: ["auth", "me"] as const,
  targets: (params: ListTargetsParams) => ["targets", params] as const,
  target: (id: string) => ["targets", id] as const,
  targetCalculations: (id: string) => ["targets", id, "calculations"] as const,
  calculation: (id: string) => ["calculations", id] as const,
  scoringParameters: ["scoring-parameters"] as const,
};
