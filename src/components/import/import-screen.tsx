"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { useImportTargets } from "@/application/use-acquisition";
import { Notice } from "@/components/shared/notice";
import { ScoreStatement } from "@/components/shared/status-badge";
import { TargetCriteriaDrawer } from "@/components/targets/target-criteria-drawer";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ImportResult } from "@/domain/import-result";
import type { TargetSummary } from "@/domain/target";
import { errorMessage } from "@/lib/presentation";
import { cn } from "@/lib/utils";

const MAX_BYTES = 1_048_576;

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < MAX_BYTES) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / MAX_BYTES).toFixed(2)} Mio`;
}

export function ImportScreen() {
  const importFile = useImportTargets();
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);

  function choose(next: File | null) {
    setFailure(null);
    setResult(null);
    setFile(next);
  }

  function submit() {
    setFailure(null);
    setResult(null);
    if (!file) {
      setFailure("Choisissez d’abord un fichier CSV en cliquant dans la zone ci-dessus.");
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
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <label
          onDragEnter={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setDragOver(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            choose(event.dataTransfer.files?.[0] ?? null);
          }}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-copper bg-card px-6 py-12 text-center",
            "hover:bg-muted/50",
            "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-copper/40",
            dragOver && "bg-muted/70",
            file && "border-solid",
          )}
        >
          <input
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            aria-label="Choisir un fichier CSV"
            onChange={(event) => choose(event.target.files?.[0] ?? null)}
          />
          <span className="pointer-events-none grid size-14 place-items-center rounded-full border border-copper text-copper">
            <Upload aria-hidden="true" className="size-6" />
          </span>
          {file ? (
            <span className="pointer-events-none space-y-1">
              <span className="block font-heading text-2xl">{file.name}</span>
              <span className="block text-sm text-muted-foreground">
                {formatSize(file.size)} · Cliquez pour changer de fichier
              </span>
            </span>
          ) : (
            <span className="pointer-events-none space-y-1">
              <span className="block font-heading text-2xl">Cliquez ici pour choisir un fichier</span>
              <span className="block text-sm text-muted-foreground">ou déposez un CSV dans cette zone</span>
            </span>
          )}
          <span className="pointer-events-none max-w-lg text-xs leading-relaxed text-muted-foreground">
            En-têtes attendus : siren, nom, entite, chiffre_affaires, effectif, naf, region, resultat_net. Taille maximale : 1 Mio. Un SIREN déjà connu est rejeté, pas écrasé.
          </span>
        </label>
        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={importFile.isPending}>
            {importFile.isPending ? "Import…" : "Importer le fichier"}
          </Button>
        </div>
      </form>
      {failure ? <Notice tone="alert">{failure}</Notice> : null}
      {result ? <ImportReport result={result} /> : null}
    </div>
  );
}

function ImportReport({ result }: { result: ImportResult }) {
  const [selected, setSelected] = useState<TargetSummary | null>(null);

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
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.imported.map((row) => (
                <TableRow key={`${row.line}-${row.siren}`}>
                  <TableCell>{row.line}</TableCell>
                  <TableCell className="tabular-nums">{row.siren}</TableCell>
                  <TableCell>
                    <button
                      type="button"
                      className="text-left text-primary hover:underline"
                      onClick={() =>
                        setSelected({
                          id: row.targetId,
                          siren: row.siren,
                          name: row.name,
                          latestScore: row.score,
                          latestCompleteness: row.completeness,
                          latestCalculatedAt: null,
                        })
                      }
                    >
                      {row.name}
                    </button>
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    <ScoreStatement score={row.score} completeness={row.completeness} />
                  </TableCell>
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
      <TargetCriteriaDrawer
        target={selected}
        onOpenChange={(open) => {
          if (!open) {
            setSelected(null);
          }
        }}
      />
    </div>
  );
}
