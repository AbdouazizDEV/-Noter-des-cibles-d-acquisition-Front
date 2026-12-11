"use client";

import { useState } from "react";
import Link from "next/link";
import { useImportTargets } from "@/application/use-acquisition";
import { ScoreBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ImportResult } from "@/domain/import-result";
import { errorMessage } from "@/lib/presentation";

const MAX_BYTES = 1_048_576;

export function ImportScreen() {
  const importFile = useImportTargets();
  const [file, setFile] = useState<File | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);

  function submit() {
    setFailure(null);
    setResult(null);
    if (!file) {
      setFailure("Le fichier CSV est obligatoire.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setFailure("Le fichier dépasse 1 Mio.");
      return;
    }
    importFile.mutate(file, {
      onSuccess: (imported) => setResult(imported),
      onError: (error) => setFailure(errorMessage(error)),
    });
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        En-têtes attendus : siren, nom, entite, chiffre_affaires, effectif, naf, region, resultat_net. Un SIREN déjà connu est rejeté, pas écrasé.
      </p>
      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <input
          type="file"
          accept=".csv,text/csv"
          aria-label="Fichier CSV"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <Button type="submit" disabled={importFile.isPending}>
          {importFile.isPending ? "Import…" : "Importer"}
        </Button>
      </form>
      {failure ? (
        <p className="text-sm text-destructive" role="alert">
          {failure}
        </p>
      ) : null}
      {result ? <ImportReport result={result} /> : null}
    </div>
  );
}

function ImportReport({ result }: { result: ImportResult }) {
  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h2 className="text-base font-medium">Importées ({result.imported.length})</h2>
        {result.imported.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune ligne importée.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ligne</TableHead>
                <TableHead>SIREN</TableHead>
                <TableHead>Nom</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Complétude</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.imported.map((row) => (
                <TableRow key={`${row.line}-${row.siren}`}>
                  <TableCell>{row.line}</TableCell>
                  <TableCell className="tabular-nums">{row.siren}</TableCell>
                  <TableCell>
                    <Link href={`/entreprises/${row.targetId}`} className="text-primary hover:underline">
                      {row.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <ScoreBadge score={row.score} />
                  </TableCell>
                  <TableCell className="tabular-nums">{row.completeness}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
      <section className="space-y-2">
        <h2 className="text-base font-medium">Rejetées ({result.rejected.length})</h2>
        {result.rejected.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucune ligne rejetée.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ligne</TableHead>
                <TableHead>SIREN</TableHead>
                <TableHead>Motif</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.rejected.map((row) => (
                <TableRow key={`${row.line}-${row.siren}-${row.reason}`}>
                  <TableCell>{row.line}</TableCell>
                  <TableCell className="tabular-nums">{row.siren || "—"}</TableCell>
                  <TableCell className="whitespace-normal">{row.reason}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </div>
  );
}
