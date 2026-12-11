import Link from "next/link";
import { ScoreBadge } from "@/components/shared/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { TargetSummary } from "@/domain/target";
import { formatDateTime } from "@/lib/presentation";

export function TargetTable({ targets }: { targets: TargetSummary[] }) {
  return (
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
        {targets.map((target) => (
          <TableRow key={target.id}>
            <TableCell>
              <Link href={`/entreprises/${target.id}`} className="font-heading text-base text-foreground hover:text-primary">
                {target.name}
              </Link>
            </TableCell>
            <TableCell className="tabular-nums tracking-wide">{target.siren}</TableCell>
            <TableCell>
              <ScoreBadge score={target.latestScore} />
            </TableCell>
            <TableCell className="tabular-nums">{target.latestCompleteness ?? "—"}</TableCell>
            <TableCell>{formatDateTime(target.latestCalculatedAt)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
