"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { UpdateScoringParameterInput } from "@/domain/scoring";
import type { ListTargetsParams } from "@/domain/target";
import { getCalculation, replayCalculation } from "@/infrastructure/api/calculations-api";
import { importTargets } from "@/infrastructure/api/imports-api";
import { lookupRegistry } from "@/infrastructure/api/registry-api";
import { listScoringParameters, updateScoringParameter } from "@/infrastructure/api/scoring-api";
import {
  enrichTarget,
  getTarget,
  listTargetCalculations,
  listTargets,
  recalculateTarget,
} from "@/infrastructure/api/targets-api";
import { queryKeys } from "@/lib/query-keys";

export function useTargetList(params: ListTargetsParams) {
  return useQuery({
    queryKey: queryKeys.targets(params),
    queryFn: () => listTargets(params),
  });
}

export function useTarget(id: string) {
  return useQuery({
    queryKey: queryKeys.target(id),
    queryFn: () => getTarget(id),
  });
}

export function useTargetCalculations(id: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.targetCalculations(id),
    queryFn: () => listTargetCalculations(id),
    enabled: enabled && id.length > 0,
  });
}

export function useCalculation(id: string) {
  return useQuery({
    queryKey: queryKeys.calculation(id),
    queryFn: () => getCalculation(id),
  });
}

export function useScoringParameters() {
  return useQuery({
    queryKey: queryKeys.scoringParameters,
    queryFn: listScoringParameters,
  });
}

export function useRecalculateTarget(id: string) {
  const refresh = useRefreshTargets();
  return useMutation({
    mutationFn: () => recalculateTarget(id),
    onSuccess: () => refresh(),
  });
}

export function useEnrichTarget(id: string) {
  const refresh = useRefreshTargets();
  return useMutation({
    mutationFn: (simulateOutage: boolean) => enrichTarget(id, simulateOutage),
    onSuccess: () => refresh(),
  });
}

export function useReplayCalculation(id: string) {
  return useMutation({
    mutationFn: () => replayCalculation(id),
  });
}

export function useRegistryLookup() {
  return useMutation({
    mutationFn: (input: { siren: string; simulateOutage: boolean }) =>
      lookupRegistry(input.siren, input.simulateOutage),
  });
}

export function useImportTargets() {
  const refresh = useRefreshTargets();
  return useMutation({
    mutationFn: (file: File) => importTargets(file),
    onSuccess: () => refresh(),
  });
}

export function useUpdateScoringParameter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; body: UpdateScoringParameterInput }) =>
      updateScoringParameter(input.id, input.body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.scoringParameters });
    },
  });
}

function useRefreshTargets() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ["targets"] });
  };
}
