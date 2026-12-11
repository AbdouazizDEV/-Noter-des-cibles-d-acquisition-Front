"use client";

import { useState } from "react";
import { useScoringParameters, useUpdateScoringParameter } from "@/application/use-acquisition";
import { QueryState } from "@/components/shared/query-state";
import { Button } from "@/components/ui/button";
import type { ComparisonRule, ScoringParameter, UpdateScoringParameterInput } from "@/domain/scoring";
import { criterionLabel } from "@/domain/scoring";
import { describeRule, errorMessage, fieldClassName, formatDateTime } from "@/lib/presentation";

export function ScoringScreen() {
  const query = useScoringParameters();

  return (
    <QueryState query={query} label="Chargement des paramètres.">
      {query.data ? (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Ces critères sont communs aux deux entités. Un enregistrement ne recalcule pas les cibles déjà notées.
            {query.data[0] ? ` Version de configuration ${query.data[0].configVersion}.` : ""}
          </p>
          {query.data.map((parameter) => (
            <ParameterForm
              key={`${parameter.id}-${parameter.configVersion}-${parameter.updatedAt}`}
              parameter={parameter}
            />
          ))}
        </div>
      ) : null}
    </QueryState>
  );
}

function ParameterForm({ parameter }: { parameter: ScoringParameter }) {
  const update = useUpdateScoringParameter();
  const initial = ruleDraft(parameter.rule);
  const [weight, setWeight] = useState(parameter.weight);
  const [active, setActive] = useState(parameter.active);
  const [draft, setDraft] = useState(initial);
  const [message, setMessage] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  function save() {
    setMessage(null);
    setFailure(null);
    const built = buildRule(draft);
    if (typeof built === "string") {
      setFailure(built);
      return;
    }
    const body: UpdateScoringParameterInput = {};
    if (weight.trim() !== parameter.weight) {
      body.weight = weight.trim();
    }
    if (active !== parameter.active) {
      body.active = active;
    }
    if (JSON.stringify(built) !== JSON.stringify(parameter.rule)) {
      body.rule = built;
    }
    if (body.weight === undefined && body.active === undefined && body.rule === undefined) {
      setMessage("Aucune modification à enregistrer.");
      return;
    }
    update.mutate(
      { id: parameter.id, body },
      {
        onSuccess: (saved) => {
          setMessage(
            saved.configVersion === parameter.configVersion
              ? "Le paramètre est inchangé."
              : `Enregistré. La configuration passe en version ${saved.configVersion}.`,
          );
        },
        onError: (error) => setFailure(errorMessage(error)),
      },
    );
  }

  return (
    <form
      className="space-y-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-medium">{criterionLabel(parameter.criterion)}</h2>
        <p className="text-xs text-muted-foreground">Mis à jour le {formatDateTime(parameter.updatedAt)}</p>
      </div>
      <p className="text-sm text-muted-foreground">Règle actuelle : {describeRule(parameter.rule)}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm">
          Poids
          <input className={fieldClassName} value={weight} onChange={(event) => setWeight(event.target.value)} inputMode="decimal" />
        </label>
        <label className="flex items-center gap-2 self-end text-sm">
          <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />
          Critère actif
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Type de règle
          <select
            className={fieldClassName}
            value={draft.type}
            onChange={(event) => setDraft({ ...draft, type: event.target.value as ComparisonRule["type"] })}
          >
            <option value="BETWEEN_INCLUSIVE">Entre deux bornes</option>
            <option value="STARTS_WITH_ANY">Commence par</option>
            <option value="EQUALS">Égal à</option>
            <option value="GREATER_THAN">Supérieur à</option>
          </select>
        </label>
      </div>
      <RuleFields draft={draft} onChange={setDraft} />
      <Button type="submit" disabled={update.isPending}>
        {update.isPending ? "Enregistrement…" : "Enregistrer"}
      </Button>
      {message ? (
        <p className="text-sm" role="status">
          {message}
        </p>
      ) : null}
      {failure ? (
        <p className="text-sm text-destructive" role="alert">
          {failure}
        </p>
      ) : null}
    </form>
  );
}

type RuleDraft = {
  type: ComparisonRule["type"];
  min: string;
  max: string;
  prefixes: string;
  expected: string;
  threshold: string;
};

function RuleFields({ draft, onChange }: { draft: RuleDraft; onChange: (draft: RuleDraft) => void }) {
  if (draft.type === "BETWEEN_INCLUSIVE") {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          Minimum
          <input className={fieldClassName} value={draft.min} onChange={(event) => onChange({ ...draft, min: event.target.value })} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Maximum
          <input className={fieldClassName} value={draft.max} onChange={(event) => onChange({ ...draft, max: event.target.value })} />
        </label>
      </div>
    );
  }
  if (draft.type === "STARTS_WITH_ANY") {
    return (
      <label className="flex flex-col gap-1 text-sm">
        Préfixes, séparés par des virgules
        <input
          className={fieldClassName}
          value={draft.prefixes}
          onChange={(event) => onChange({ ...draft, prefixes: event.target.value })}
        />
      </label>
    );
  }
  if (draft.type === "EQUALS") {
    return (
      <label className="flex flex-col gap-1 text-sm">
        Valeur attendue
        <input
          className={fieldClassName}
          value={draft.expected}
          onChange={(event) => onChange({ ...draft, expected: event.target.value })}
        />
      </label>
    );
  }
  return (
    <label className="flex flex-col gap-1 text-sm">
      Seuil
      <input
        className={fieldClassName}
        value={draft.threshold}
        onChange={(event) => onChange({ ...draft, threshold: event.target.value })}
      />
    </label>
  );
}

function ruleDraft(rule: ComparisonRule): RuleDraft {
  return {
    type: rule.type,
    min: rule.type === "BETWEEN_INCLUSIVE" ? rule.min : "",
    max: rule.type === "BETWEEN_INCLUSIVE" ? rule.max : "",
    prefixes: rule.type === "STARTS_WITH_ANY" ? rule.prefixes.join(", ") : "",
    expected: rule.type === "EQUALS" ? rule.expected : "",
    threshold: rule.type === "GREATER_THAN" ? rule.threshold : "",
  };
}

function buildRule(draft: RuleDraft): ComparisonRule | string {
  if (draft.type === "BETWEEN_INCLUSIVE") {
    if (draft.min.trim() === "" || draft.max.trim() === "") {
      return "Les deux bornes sont obligatoires.";
    }
    return { type: "BETWEEN_INCLUSIVE", min: draft.min.trim(), max: draft.max.trim() };
  }
  if (draft.type === "STARTS_WITH_ANY") {
    const prefixes = draft.prefixes
      .split(",")
      .map((prefix) => prefix.trim())
      .filter((prefix) => prefix !== "");
    if (prefixes.length === 0) {
      return "Au moins un préfixe est obligatoire.";
    }
    return { type: "STARTS_WITH_ANY", prefixes };
  }
  if (draft.type === "EQUALS") {
    if (draft.expected.trim() === "") {
      return "La valeur attendue est obligatoire.";
    }
    return { type: "EQUALS", expected: draft.expected.trim() };
  }
  if (draft.threshold.trim() === "") {
    return "Le seuil est obligatoire.";
  }
  return { type: "GREATER_THAN", threshold: draft.threshold.trim() };
}
