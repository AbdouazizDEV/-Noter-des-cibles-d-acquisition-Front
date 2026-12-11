"use client";

import { useState } from "react";
import { TargetCriteriaDrawer } from "@/components/targets/target-criteria-drawer";
import { ScoreStatement } from "@/components/shared/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { TargetSummary } from "@/domain/target";
import { formatDateTime } from "@/lib/presentation";

export function TargetTable({ targets }: { targets: TargetSummary[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = targets.find((target) => target.id === selectedId) ?? null;

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nom</TableHead>
            <TableHead>SIREN</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Dernier calcul</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {targets.map((target) => (
            <TableRow
              key={target.id}
              tabIndex={0}
              role="button"
              aria-haspopup="dialog"
              aria-label={`Détail des critères de ${target.name}`}
              className="cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              onClick={() => setSelectedId(target.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setSelectedId(target.id);
                }
              }}
            >
              <TableCell className="font-heading text-base">{target.name}</TableCell>
              <TableCell className="tabular-nums tracking-wide">{target.siren}</TableCell>
              <TableCell className="whitespace-normal">
                <ScoreStatement
                  score={target.latestScore}
                  completeness={target.latestCompleteness}
                  registryUnavailable={target.registryUnavailable === true}
                />
              </TableCell>
              <TableCell>{formatDateTime(target.latestCalculatedAt)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TargetCriteriaDrawer
        target={selected}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedId(null);
          }
        }}
      />
    </>
  );
}
