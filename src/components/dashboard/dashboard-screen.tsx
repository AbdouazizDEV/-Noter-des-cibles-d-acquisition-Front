"use client";

import Link from "next/link";
import { useTargetList } from "@/application/use-acquisition";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryState } from "@/components/shared/query-state";
import { StatCard } from "@/components/shared/stat-card";
import { ScoreBadge } from "@/components/shared/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { TargetSummary } from "@/domain/target";
import { formatDateTime } from "@/lib/presentation";

const PAGE_LIMIT = 100;

export function DashboardScreen() {
  const query = useTargetList({ page: 1, limit: PAGE_LIMIT, sort: "score", direction: "desc" });

  return (
    <QueryState query={query} label="Chargement du tableau de bord.">
      {query.data ? <DashboardContent items={query.data.items} total={query.data.total} /> : null}
    </QueryState>
  );
}

function DashboardContent({ items, total }: { items: TargetSummary[]; total: number }) {
  const covered = items.length === total;
  const summary = covered ? summarize(items) : null;

  if (total === 0) {
    return (
      <EmptyState
        title="Aucune cible"
        description="L'entité connectée n'a pas encore d'entreprise. L'import CSV permet d'en ajouter."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Cibles" value={String(total)} />
        <StatCard
          label="Score moyen"
          value={summary?.averageScore ?? "—"}
          hint={covered ? "Moyenne des scores calculables de l'entité." : "Non calculé : la page ne couvre pas toutes les cibles."}
        />
        <StatCard
          label="Complétude moyenne"
          value={summary?.averageCompleteness ?? "—"}
          hint={covered ? "Moyenne des complétudes renseignées." : "Non calculé : la page ne couvre pas toutes les cibles."}
        />
        <StatCard
          label="Scores non calculables"
          value={summary ? String(summary.nullScores) : "—"}
          hint={covered ? undefined : "Non calculé : la page ne couvre pas toutes les cibles."}
        />
      </div>
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-medium">Cibles</h2>
          <Link href="/entreprises" className="text-sm text-primary hover:underline">
            Voir la liste
          </Link>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>SIREN</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Complétude</TableHead>
              <TableHead>Dernier calcul</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((target) => (
              <TableRow key={target.id}>
                <TableCell>
                  <Link href={`/entreprises/${target.id}`} className="font-medium text-primary hover:underline">
                    {target.name}
                  </Link>
                </TableCell>
                <TableCell className="tabular-nums">{target.siren}</TableCell>
                <TableCell>
                  <ScoreBadge score={target.latestScore} />
                </TableCell>
                <TableCell className="tabular-nums">{target.latestCompleteness ?? "—"}</TableCell>
                <TableCell>{formatDateTime(target.latestCalculatedAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}

function summarize(items: TargetSummary[]) {
  const scores = items.flatMap((item) => {
    if (item.latestScore === null) {
      return [];
    }
    const value = Number(item.latestScore);
    return Number.isFinite(value) ? [value] : [];
  });
  const completeness = items.flatMap((item) => {
    if (item.latestCompleteness === null) {
      return [];
    }
    const value = Number(item.latestCompleteness);
    return Number.isFinite(value) ? [value] : [];
  });
  return {
    nullScores: items.filter((item) => item.latestScore === null).length,
    averageScore: scores.length > 0 ? mean(scores) : "—",
    averageCompleteness: completeness.length > 0 ? mean(completeness) : "—",
  };
}

function mean(values: number[]): string {
  const total = values.reduce((sum, value) => sum + value, 0);
  return (total / values.length).toFixed(2);
}
