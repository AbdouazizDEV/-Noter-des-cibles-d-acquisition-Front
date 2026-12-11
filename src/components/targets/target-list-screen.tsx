"use client";

import { useMemo, useState } from "react";
import { useTargetList } from "@/application/use-acquisition";
import { EmptyState } from "@/components/feedback/empty-state";
import { Field, SelectInput, TextInput } from "@/components/shared/field";
import { Pager } from "@/components/shared/pager";
import { QueryState } from "@/components/shared/query-state";
import { TargetTable } from "@/components/shared/target-table";
import { Button } from "@/components/ui/button";
import type { SortDirection, TargetSortField } from "@/domain/target";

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
    <div className="space-y-5">
      <form
        className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(draft.trim());
          setPage(1);
        }}
      >
        <Field label="Nom ou SIREN" className="flex-1">
          <TextInput value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Rechercher" />
        </Field>
        <Field label="Trier par">
          <SelectInput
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
          </SelectInput>
        </Field>
        <Field label="Sens">
          <SelectInput
            value={direction}
            onChange={(event) => {
              setDirection(event.target.value as SortDirection);
              setPage(1);
            }}
          >
            <option value="desc">Décroissant</option>
            <option value="asc">Croissant</option>
          </SelectInput>
        </Field>
        <Button type="submit">Rechercher</Button>
      </form>
      <QueryState query={query} label="Chargement des entreprises.">
        {query.data && query.data.items.length === 0 ? (
          <EmptyState title="Aucune entreprise" description="Aucune cible de l’entité ne correspond à cette recherche." />
        ) : null}
        {query.data && query.data.items.length > 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {query.data.total} {query.data.total > 1 ? "entreprises" : "entreprise"}
            </p>
            <TargetTable targets={query.data.items} />
            <Pager page={query.data.page} pageCount={pageCount} onPage={setPage} />
          </div>
        ) : null}
      </QueryState>
    </div>
  );
}
