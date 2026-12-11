"use client";

import Link from "next/link";
import { useTargetCalculations } from "@/application/use-acquisition";
import { QueryState } from "@/components/shared/query-state";
import { CriteriaTable } from "@/components/shared/criteria-table";
import { ScoreStatement } from "@/components/shared/status-badge";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { TargetSummary } from "@/domain/target";
import { hasRegistryOutage } from "@/lib/presentation";

export function TargetCriteriaDrawer({
  target,
  onOpenChange,
}: {
  target: TargetSummary | null;
  onOpenChange: (open: boolean) => void;
}) {
  const open = target !== null;
  const history = useTargetCalculations(target?.id ?? "", open);
  const latest = history.data?.[0];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        {target ? (
          <>
            <SheetHeader>
              <SheetTitle>{target.name}</SheetTitle>
              <SheetDescription>SIREN {target.siren}</SheetDescription>
            </SheetHeader>
            <p>
              <ScoreStatement
                score={latest?.score ?? target.latestScore}
                completeness={latest?.completeness ?? target.latestCompleteness}
                registryUnavailable={latest ? hasRegistryOutage(latest) : false}
                className="font-heading text-lg"
              />
            </p>
            <QueryState query={history} label="Chargement des critères.">
              {latest ? (
                <CriteriaTable criteria={latest.evaluatedCriteria} />
              ) : (
                <p className="text-sm text-muted-foreground">Aucun calcul enregistré pour cette cible.</p>
              )}
            </QueryState>
            <Link href={`/entreprises/${target.id}`} className="text-sm text-primary hover:underline">
              Ouvrir la fiche
            </Link>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
