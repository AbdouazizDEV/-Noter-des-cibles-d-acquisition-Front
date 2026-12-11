"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useTargetList } from "@/application/use-acquisition";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryState } from "@/components/shared/query-state";
import { ScoreBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { SortDirection, TargetSortField } from "@/domain/target";
import { fieldClassName, formatDateTime } from "@/lib/presentation";

const SORT_FIELDS: { value: TargetSortField; label: string }[] = [
  { value: "score", label: "Score" },
  { value: "completeness", label: "Complétude" },
  { value: "name", label: "Nom" },
  { value: "createdAt", label: "Date de création" },
];

export function TargetListScreen() {
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<TargetSortField>("score");
  const [direction, setDirection] = useState<SortDirection>("desc");
  const params = useMemo(
    () => ({ page, limit: 20, sort, direction, search: search || undefined }),
    [page, sort, direction, search],
  );
  const query = useTargetList(params);
  const pageCount = query.data ? Math.max(1, Math.ceil(query.data.total / query.data.limit)) : 1;

  return (
    <div className="space-y-4">
      <form
        className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(draft.trim());
          setPage(1);
        }}
      >
        <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
          Nom ou SIREN
          <input
            className={fieldClassName}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Rechercher"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Trier par
          <select
            className={fieldClassName}
            value={sort}
            onChange={(event) => {
              setSort(event.target.value as TargetSortField);
              setPage(1);
            }}
          >
            {SORT_FIELDS.map((field) => (
              <option key={field.value} value={field.value}>
                {field.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Sens
          <select
            className={fieldClassName}
            value={direction}
            onChange={(event) => {
              setDirection(event.target.value as SortDirection);
              setPage(1);
            }}
          >
            <option value="desc">Décroissant</option>
            <option value="asc">Croissant</option>
          </select>
        </label>
        <Button type="submit">Rechercher</Button>
      </form>
      <QueryState query={query} label="Chargement des entreprises.">
        {query.data && query.data.items.length === 0 ? (
          <EmptyState
            title="Aucune entreprise"
            description="Aucune cible de l'entité ne correspond à cette recherche."
          />
        ) : null}
        {query.data && query.data.items.length > 0 ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {query.data.total} {query.data.total > 1 ? "entreprises" : "entreprise"}
            </p>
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
                {query.data.items.map((target) => (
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
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Page {query.data.page} sur {pageCount}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={query.data.page <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                >
                  Page précédente
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={query.data.page >= pageCount}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Page suivante
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </QueryState>
    </div>
  );
}
