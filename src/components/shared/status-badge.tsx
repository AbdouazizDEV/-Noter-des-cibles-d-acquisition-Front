import type { DataOrigin, MatchStatus, RetrievalStatus } from "@/domain/scoring";
import { formatScoreStatement } from "@/lib/presentation";
import { cn } from "@/lib/utils";

const MATCH_PRESENTATION: Record<MatchStatus, { label: string; pip: string }> = {
  MATCH: { label: "Correspond", pip: "bg-success" },
  NO_MATCH: { label: "Ne correspond pas", pip: "bg-warning" },
  UNKNOWN: { label: "Inconnu", pip: "bg-muted-foreground" },
  UNAVAILABLE: { label: "Indisponible", pip: "bg-info" },
};

const RETRIEVAL_PRESENTATION: Record<RetrievalStatus, { label: string; pip: string }> = {
  PRESENT: { label: "Présent", pip: "bg-success" },
  MISSING: { label: "Inconnu", pip: "bg-muted-foreground" },
  UNAVAILABLE: { label: "Indisponible", pip: "bg-info" },
};

const ORIGIN_LABELS: Record<DataOrigin, string> = {
  CSV: "CSV",
  REGISTRY: "Registre",
};

function Mark({ label, pip, labelledBy }: { label: string; pip: string; labelledBy?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm" aria-label={labelledBy}>
      <span aria-hidden="true" className={cn("size-1.5 shrink-0", pip)} />
      {label}
    </span>
  );
}

export function MatchStatusBadge({ status }: { status: MatchStatus }) {
  const presentation = MATCH_PRESENTATION[status];
  return <Mark label={presentation.label} pip={presentation.pip} labelledBy={`Statut du critère : ${presentation.label}`} />;
}

export function RetrievalStatusBadge({ status }: { status: RetrievalStatus }) {
  const presentation = RETRIEVAL_PRESENTATION[status];
  return <Mark label={presentation.label} pip={presentation.pip} />;
}

export function OriginBadge({ origin }: { origin: DataOrigin | null }) {
  if (origin === null) {
    return <span className="text-muted-foreground">—</span>;
  }
  return <span className="text-[0.68rem] tracking-[0.14em] uppercase">{ORIGIN_LABELS[origin]}</span>;
}

export function ScoreStatement({
  score,
  completeness,
  registryUnavailable = false,
  className,
}: {
  score: string | null;
  completeness: string | null;
  registryUnavailable?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("text-sm leading-snug", className)}>
      {formatScoreStatement(score, completeness, { registryUnavailable })}
    </span>
  );
}
