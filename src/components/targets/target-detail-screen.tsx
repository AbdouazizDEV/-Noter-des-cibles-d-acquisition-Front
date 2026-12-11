"use client";

import { useState } from "react";
import Link from "next/link";
import {
  useEnrichTarget,
  useRecalculateTarget,
  useRegistryLookup,
  useTarget,
  useTargetCalculations,
} from "@/application/use-acquisition";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageMeta } from "@/components/layout/page-meta";
import { QueryState } from "@/components/shared/query-state";
import { PageHeader } from "@/components/shared/page-header";
import { OriginBadge, RetrievalStatusBadge, ScoreBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { EnrichmentResult, RegistryCompany } from "@/domain/registry";
import type { TargetFields } from "@/domain/target";
import {
  REGISTRY_FIELD_LABELS,
  TARGET_FIELD_LABELS,
  errorMessage,
  formatDateTime,
  formatFieldValue,
  formatNumber,
} from "@/lib/presentation";

const FIELD_ORDER = ["revenue", "employeeCount", "nafCode", "region", "netIncome"] as const;

type ActionName = "recalculate" | "enrich" | "enrich-fail";

const ACTION_COPY: Record<ActionName, { title: string; description: string; confirmLabel: string }> = {
  recalculate: {
    title: "Recalculer la cible",
    description: "Un nouveau calcul est enregistré avec les paramètres courants. Les champs de la cible ne changent pas.",
    confirmLabel: "Recalculer",
  },
  enrich: {
    title: "Enrichir depuis le registre",
    description: "Seuls l'effectif et le résultat net encore vides peuvent être complétés. Une valeur déjà présente n'est pas remplacée.",
    confirmLabel: "Enrichir",
  },
  "enrich-fail": {
    title: "Simuler une panne du registre",
    description: "Les champs encore vides qui dépendent du registre passent au statut Indisponible. L'opération reste un succès côté API.",
    confirmLabel: "Simuler la panne",
  },
};

export function TargetDetailScreen({ id }: { id: string }) {
  const targetQuery = useTarget(id);
  const historyQuery = useTargetCalculations(id);
  const recalculate = useRecalculateTarget(id);
  const enrich = useEnrichTarget(id);
  const registry = useRegistryLookup();
  const [action, setAction] = useState<ActionName | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const target = targetQuery.data;

  async function confirmAction() {
    if (!action) {
      return;
    }
    setFailure(null);
    try {
      if (action === "recalculate") {
        const calculation = await recalculate.mutateAsync();
        setNotice(
          calculation.score === null
            ? "Un calcul a été enregistré. Le score n'est pas calculable."
            : `Un calcul a été enregistré. Score ${calculation.score}, complétude ${calculation.completeness}.`,
        );
      } else {
        const result = await enrich.mutateAsync(action === "enrich-fail");
        setNotice(describeEnrichment(result));
      }
      setAction(null);
    } catch (error) {
      setFailure(errorMessage(error));
      setAction(null);
    }
  }

  return (
    <div className="space-y-6">
      <QueryState query={targetQuery} label="Chargement de l'entreprise.">
        {target ? (
          <>
            <PageMeta
              title={target.name}
              breadcrumbs={[
                { label: "Tableau de bord", href: "/" },
                { label: "Entreprises", href: "/entreprises" },
                { label: target.name },
              ]}
            />
            <PageHeader title={target.name} description={`SIREN ${target.siren}`} />
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span>
                Score <ScoreBadge score={target.latestScore} />
              </span>
              <span className="tabular-nums">Complétude {target.latestCompleteness ?? "—"}</span>
              <span>Dernier calcul {formatDateTime(target.latestCalculatedAt)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => setAction("recalculate")} disabled={recalculate.isPending || enrich.isPending}>
                Recalculer
              </Button>
              <Button type="button" variant="outline" onClick={() => setAction("enrich")} disabled={recalculate.isPending || enrich.isPending}>
                Enrichir
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAction("enrich-fail")}
                disabled={recalculate.isPending || enrich.isPending}
              >
                Simuler une panne
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={registry.isPending}
                onClick={() => registry.mutate({ siren: target.siren, simulateOutage: false })}
              >
                Consulter le registre
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={registry.isPending}
                onClick={() => registry.mutate({ siren: target.siren, simulateOutage: true })}
              >
                Registre indisponible
              </Button>
            </div>
            {notice ? (
              <p className="text-sm text-foreground" role="status">
                {notice}
              </p>
            ) : null}
            {failure ? (
              <p className="text-sm text-destructive" role="alert">
                {failure}
              </p>
            ) : null}
            <section className="space-y-3">
              <h2 className="text-base font-medium">Champs</h2>
              <FieldsTable fields={target.fields} />
            </section>
            <RegistryResult
              pending={registry.isPending}
              company={registry.data}
              error={registry.isError ? errorMessage(registry.error) : null}
            />
          </>
        ) : null}
      </QueryState>
      <section className="space-y-3">
        <h2 className="text-base font-medium">Historique des calculs</h2>
        <QueryState query={historyQuery} label="Chargement de l'historique.">
          {historyQuery.data && historyQuery.data.length === 0 ? (
            <EmptyState title="Aucun calcul" description="Cette cible n'a pas encore d'historique." />
          ) : null}
          {historyQuery.data && historyQuery.data.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Complétude</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Détail</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {historyQuery.data.map((calculation) => (
                  <TableRow key={calculation.id}>
                    <TableCell>{formatDateTime(calculation.calculatedAt)}</TableCell>
                    <TableCell>
                      <ScoreBadge score={calculation.score} />
                    </TableCell>
                    <TableCell className="tabular-nums">{calculation.completeness}</TableCell>
                    <TableCell className="tabular-nums">{calculation.parametersVersion}</TableCell>
                    <TableCell>
                      <Link
                        href={`/entreprises/${id}/calculs/${calculation.id}`}
                        className="text-primary hover:underline"
                      >
                        Voir
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : null}
        </QueryState>
      </section>
      <ConfirmDialog
        open={action !== null}
        title={action ? ACTION_COPY[action].title : ""}
        description={action ? ACTION_COPY[action].description : ""}
        confirmLabel={action ? ACTION_COPY[action].confirmLabel : "Confirmer"}
        pending={recalculate.isPending || enrich.isPending}
        onOpenChange={(open) => {
          if (!open) {
            setAction(null);
          }
        }}
        onConfirm={() => void confirmAction()}
      />
    </div>
  );
}

function FieldsTable({ fields }: { fields: TargetFields }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Champ</TableHead>
          <TableHead>Valeur</TableHead>
          <TableHead>Origine</TableHead>
          <TableHead>Obtenu le</TableHead>
          <TableHead>Disponibilité</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {FIELD_ORDER.map((key) => {
          const field = fields[key];
          return (
            <TableRow key={key}>
              <TableCell>{TARGET_FIELD_LABELS[key]}</TableCell>
              <TableCell>{formatFieldValue(field.value)}</TableCell>
              <TableCell>
                <OriginBadge origin={field.origin} />
              </TableCell>
              <TableCell>{formatDateTime(field.obtainedAt)}</TableCell>
              <TableCell>
                <RetrievalStatusBadge status={field.retrievalStatus} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

function RegistryResult({
  pending,
  company,
  error,
}: {
  pending: boolean;
  company: RegistryCompany | undefined;
  error: string | null;
}) {
  return (
    <section className="space-y-2">
      <h2 className="text-base font-medium">Registre public</h2>
      <p className="text-sm text-muted-foreground">
        Cette consultation lit le registre. Elle ne modifie pas la cible. L’enrichissement est l’action qui complète les champs vides.
      </p>
      {pending ? <p className="text-sm">Consultation du registre…</p> : null}
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {company ? (
        <p className="text-sm">
          SIREN {company.siren}, effectif {formatNumber(company.effectif)}, résultat net {formatNumber(company.resultat_net)}.
        </p>
      ) : null}
    </section>
  );
}

function describeEnrichment(result: EnrichmentResult): string {
  if (!result.registryCalled) {
    return "Le registre n'a pas été appelé : l'effectif et le résultat net sont déjà renseignés.";
  }
  const parts = ["Le registre a été consulté."];
  if (result.filled.length > 0) {
    parts.push(`Champs complétés : ${result.filled.map((field) => REGISTRY_FIELD_LABELS[field]).join(", ")}.`);
  }
  if (result.unavailable.length > 0) {
    parts.push(`Champs indisponibles : ${result.unavailable.map((field) => REGISTRY_FIELD_LABELS[field]).join(", ")}.`);
  }
  if (result.filled.length === 0 && result.unavailable.length === 0) {
    parts.push("Aucun champ vide n'a été complété.");
  }
  parts.push(result.calculation ? "Un nouveau calcul a été enregistré." : "Aucun nouveau calcul n'a été enregistré.");
  return parts.join(" ");
}
