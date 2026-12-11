import { OriginBadge, MatchStatusBadge } from "@/components/shared/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { EvaluatedCriterion } from "@/domain/calculation";
import { criterionLabel } from "@/domain/scoring";
import { formatDateTime, formatFieldValue } from "@/lib/presentation";

export function CriteriaTable({ criteria }: { criteria: EvaluatedCriterion[] }) {
  if (criteria.length === 0) {
    return <p className="text-sm text-muted-foreground">Aucun critère évalué.</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Critère</TableHead>
          <TableHead>Valeur</TableHead>
          <TableHead>Statut</TableHead>
          <TableHead>Poids</TableHead>
          <TableHead>Origine</TableHead>
          <TableHead>Date source</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {criteria.map((criterion) => (
          <TableRow key={criterion.criterion}>
            <TableCell>{criterionLabel(criterion.criterion)}</TableCell>
            <TableCell>{formatFieldValue(criterion.value)}</TableCell>
            <TableCell>
              <MatchStatusBadge status={criterion.status} />
            </TableCell>
            <TableCell className="tabular-nums">{criterion.weight}</TableCell>
            <TableCell>
              <OriginBadge origin={criterion.origin} />
            </TableCell>
            <TableCell>{formatDateTime(criterion.sourceDate)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
