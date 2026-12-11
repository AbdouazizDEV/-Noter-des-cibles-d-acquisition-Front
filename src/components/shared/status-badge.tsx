import type { DataOrigin, MatchStatus, RetrievalStatus } from "@/domain/scoring";
import { cn } from "@/lib/utils";

const MATCH_PRESENTATION: Record<MatchStatus, { label: string; pip: string }> = {
  MATCH: { label: "Satisfait", pip: "bg-success" },
  NO_MATCH: { label: "Non satisfait", pip: "bg-warning" },
  UNKNOWN: { label: "Non renseigné", pip: "bg-muted-foreground" },
  UNAVAILABLE: { label: "Indisponible", pip: "bg-info" },
};

const RETRIEVAL_PRESENTATION: Record<RetrievalStatus, { label: string; pip: string }> = {
  PRESENT: { label: "Présent", pip: "bg-success" },
  MISSING: { label: "Manquant", pip: "bg-muted-foreground" },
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

export function ScoreBadge({ score }: { score: string | null }) {
  if (score === null) {
    return <span className="text-sm text-muted-foreground">Non calculable</span>;
  }
  return <span className="font-heading text-lg tabular-nums">{score}</span>;
}
