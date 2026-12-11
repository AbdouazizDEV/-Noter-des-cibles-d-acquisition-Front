"use client";

import { useState } from "react";
import { useScoringParameters, useUpdateScoringParameter } from "@/application/use-acquisition";
import { Field, SelectInput, TextInput } from "@/components/shared/field";
import { Notice } from "@/components/shared/notice";
import { Panel } from "@/components/shared/panel";
import { QueryState } from "@/components/shared/query-state";
import { Button } from "@/components/ui/button";
import type { ComparisonRule, ScoringParameter, UpdateScoringParameterInput } from "@/domain/scoring";
import { criterionLabel } from "@/domain/scoring";
import { describeRule, errorMessage, formatDateTime } from "@/lib/presentation";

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
    <Panel>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-normal">{criterionLabel(parameter.criterion)}</h2>
          <p className="text-xs text-muted-foreground">Mis à jour le {formatDateTime(parameter.updatedAt)}</p>
        </div>
        <p className="text-sm text-muted-foreground">Règle actuelle : {describeRule(parameter.rule)}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Poids">
            <TextInput value={weight} onChange={(event) => setWeight(event.target.value)} inputMode="decimal" />
          </Field>
          <label className="flex items-center gap-2 self-end pb-2 text-sm">
            <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />
            Critère actif
          </label>
          <Field label="Type de règle">
            <SelectInput
              value={draft.type}
              onChange={(event) => setDraft({ ...draft, type: event.target.value as ComparisonRule["type"] })}
            >
              <option value="BETWEEN_INCLUSIVE">Entre deux bornes</option>
              <option value="STARTS_WITH_ANY">Commence par</option>
              <option value="EQUALS">Égal à</option>
              <option value="GREATER_THAN">Supérieur à</option>
            </SelectInput>
          </Field>
        </div>
        <RuleFields draft={draft} onChange={setDraft} />
        <Button type="submit" disabled={update.isPending}>
          {update.isPending ? "Enregistrement…" : "Enregistrer"}
        </Button>
        {message ? <Notice>{message}</Notice> : null}
        {failure ? <Notice tone="alert">{failure}</Notice> : null}
      </form>
    </Panel>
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
        <Field label="Minimum">
          <TextInput value={draft.min} onChange={(event) => onChange({ ...draft, min: event.target.value })} />
        </Field>
        <Field label="Maximum">
          <TextInput value={draft.max} onChange={(event) => onChange({ ...draft, max: event.target.value })} />
        </Field>
      </div>
    );
  }
  if (draft.type === "STARTS_WITH_ANY") {
    return (
      <Field label="Préfixes, séparés par des virgules">
        <TextInput value={draft.prefixes} onChange={(event) => onChange({ ...draft, prefixes: event.target.value })} />
      </Field>
    );
  }
  if (draft.type === "EQUALS") {
    return (
      <Field label="Valeur attendue">
        <TextInput value={draft.expected} onChange={(event) => onChange({ ...draft, expected: event.target.value })} />
      </Field>
    );
  }
  return (
    <Field label="Seuil">
      <TextInput value={draft.threshold} onChange={(event) => onChange({ ...draft, threshold: event.target.value })} />
    </Field>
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
