"use client";

import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { errorMessage } from "@/lib/presentation";

type QueryView = Pick<UseQueryResult, "isPending" | "isError" | "error" | "refetch">;

export function QueryState({ query, label, children }: { query: QueryView; label?: string; children: ReactNode }) {
  if (query.isPending) {
    return <LoadingState label={label} />;
  }
  if (query.isError) {
    return <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />;
  }
  return children;
}
