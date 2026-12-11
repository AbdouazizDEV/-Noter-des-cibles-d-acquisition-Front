"use client";

import Link from "next/link";
import { useReplayCalculation, useCalculation, useTarget } from "@/application/use-acquisition";
import { PageMeta } from "@/components/layout/page-meta";
import { CriteriaTable } from "@/components/shared/criteria-table";
import { QueryState } from "@/components/shared/query-state";
import { PageHeader } from "@/components/shared/page-header";
import { ScoreBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import type { ScoreResult } from "@/domain/calculation";
import { errorMessage, formatDateTime } from "@/lib/presentation";

export function CalculationScreen({ targetId, calculationId }: { targetId: string; calculationId: string }) {
  const calculationQuery = useCalculation(calculationId);
  const targetQuery = useTarget(targetId);
  const replay = useReplayCalculation(calculationId);
  const calculation = calculationQuery.data;
  const targetName = targetQuery.data?.name ?? "Entreprise";

  return (
    <QueryState query={calculationQuery} label="Chargement du calcul.">
      {calculation ? (
        <div className="space-y-6">
          <PageMeta
            title={`Calcul du ${formatDateTime(calculation.calculatedAt)}`}
            breadcrumbs={[
              { label: "Tableau de bord", href: "/" },
              { label: "Entreprises", href: "/entreprises" },
              { label: targetName, href: `/entreprises/${targetId}` },
              { label: "Calcul" },
            ]}
          />
          <PageHeader
            title="Calcul enregistré"
            description={`${formatDateTime(calculation.calculatedAt)} · version ${calculation.parametersVersion}`}
            actions={
              <Button type="button" onClick={() => replay.mutate()} disabled={replay.isPending}>
                {replay.isPending ? "Rejeu…" : "Rejouer"}
              </Button>
            }
          />
          <p className="text-sm text-muted-foreground">
            <Link href={`/entreprises/${targetId}`} className="text-primary hover:underline">
              Retour à {targetName}
            </Link>
          </p>
          <ScoreSummary result={calculation} />
          {calculation.reason ? <p className="text-sm">{calculation.reason}</p> : null}
          <CriteriaTable criteria={calculation.evaluatedCriteria} />
          {replay.isError ? (
            <p className="text-sm text-destructive" role="alert">
              {errorMessage(replay.error)}
            </p>
          ) : null}
          {replay.data ? (
            <section className="space-y-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
              <h2 className="text-base font-medium">Résultat du rejeu</h2>
              <p className="text-sm text-muted-foreground">
                Ce résultat est recalculé à partir de l’instantané d’origine. Il n’est pas enregistré et ne change pas l’historique.
              </p>
              <ScoreSummary result={replay.data.replayed} />
              {replay.data.replayed.reason ? <p className="text-sm">{replay.data.replayed.reason}</p> : null}
              <CriteriaTable criteria={replay.data.replayed.evaluatedCriteria} />
            </section>
          ) : null}
        </div>
      ) : null}
    </QueryState>
  );
}

function ScoreSummary({ result }: { result: ScoreResult }) {
  return (
    <dl className="grid gap-3 text-sm sm:grid-cols-3">
      <div>
        <dt className="text-muted-foreground">Score</dt>
        <dd>
          <ScoreBadge score={result.score} />
        </dd>
      </div>
      <div>
        <dt className="text-muted-foreground">Complétude</dt>
        <dd className="tabular-nums">{result.completeness}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground">Poids connu / total</dt>
        <dd className="tabular-nums">
          {result.knownWeight} / {result.totalWeight}
        </dd>
      </div>
    </dl>
  );
}
