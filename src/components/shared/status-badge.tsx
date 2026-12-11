import { Badge } from "@/components/ui/badge";
import type { DataOrigin, MatchStatus, RetrievalStatus } from "@/domain/scoring";

const MATCH_PRESENTATION: Record<MatchStatus, { label: string; className: string }> = {
  MATCH: { label: "Satisfait", className: "bg-success text-success-foreground" },
  NO_MATCH: { label: "Non satisfait", className: "bg-warning text-warning-foreground" },
  UNKNOWN: { label: "Non renseigné", className: "bg-muted text-muted-foreground" },
  UNAVAILABLE: { label: "Indisponible", className: "bg-info text-info-foreground" },
};

const RETRIEVAL_PRESENTATION: Record<RetrievalStatus, { label: string; className: string }> = {
  PRESENT: { label: "Présent", className: "bg-success text-success-foreground" },
  MISSING: { label: "Manquant", className: "bg-muted text-muted-foreground" },
  UNAVAILABLE: { label: "Indisponible", className: "bg-info text-info-foreground" },
};

const ORIGIN_LABELS: Record<DataOrigin, string> = {
  CSV: "CSV",
  REGISTRY: "Registre",
};

export function MatchStatusBadge({ status }: { status: MatchStatus }) {
  const presentation = MATCH_PRESENTATION[status];
  return (
    <Badge className={presentation.className} aria-label={`Statut du critère : ${presentation.label}`}>
      {presentation.label}
    </Badge>
  );
}

export function RetrievalStatusBadge({ status }: { status: RetrievalStatus }) {
  const presentation = RETRIEVAL_PRESENTATION[status];
  return <Badge className={presentation.className}>{presentation.label}</Badge>;
}

export function OriginBadge({ origin }: { origin: DataOrigin | null }) {
  if (origin === null) {
    return <span className="text-muted-foreground">—</span>;
  }
  return <Badge variant="outline">{ORIGIN_LABELS[origin]}</Badge>;
}

export function ScoreBadge({ score }: { score: string | null }) {
  if (score === null) {
    return <Badge variant="outline">Non calculable</Badge>;
  }
  return <span className="tabular-nums">{score}</span>;
}
