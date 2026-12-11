"use client";

import Link from "next/link";
import { useReplayCalculation, useCalculation, useTarget } from "@/application/use-acquisition";
import { PageMeta } from "@/components/layout/page-meta";
import { CriteriaTable } from "@/components/shared/criteria-table";
import { Metric, MetricGrid } from "@/components/shared/metric";
import { Notice } from "@/components/shared/notice";
import { Panel } from "@/components/shared/panel";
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
          {replay.isError ? <Notice tone="alert">{errorMessage(replay.error)}</Notice> : null}
          {replay.data ? (
            <Panel className="space-y-3">
              <h2 className="text-2xl font-normal">Résultat du rejeu</h2>
              <p className="text-sm text-muted-foreground">
                Ce résultat est recalculé à partir de l’instantané d’origine. Il n’est pas enregistré et ne change pas l’historique.
              </p>
              <ScoreSummary result={replay.data.replayed} />
              {replay.data.replayed.reason ? <p className="text-sm">{replay.data.replayed.reason}</p> : null}
              <CriteriaTable criteria={replay.data.replayed.evaluatedCriteria} />
            </Panel>
          ) : null}
        </div>
      ) : null}
    </QueryState>
  );
}

function ScoreSummary({ result }: { result: ScoreResult }) {
  return (
    <MetricGrid>
      <Metric label="Score">
        <ScoreBadge score={result.score} />
      </Metric>
      <Metric label="Complétude">
        <span className="tabular-nums">{result.completeness}</span>
      </Metric>
      <Metric label="Poids connu / total">
        <span className="tabular-nums">
          {result.knownWeight} / {result.totalWeight}
        </span>
      </Metric>
    </MetricGrid>
  );
}
