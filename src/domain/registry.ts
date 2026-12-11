import type { Calculation } from "@/domain/calculation";
import type { RegistryFieldName, TargetDetail } from "@/domain/target";

export type RegistryCompany = {
  siren: string;
  effectif: number;
  resultat_net: number;
};

export type EnrichmentResult = {
  registryCalled: boolean;
  filled: RegistryFieldName[];
  unavailable: RegistryFieldName[];
  target: TargetDetail;
  calculation: Calculation | null;
};
