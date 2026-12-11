"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEMO_ACCOUNT_CHOICES, type DemoAccountId } from "@/infrastructure/auth/demo-account-choices";
import { signIn } from "@/infrastructure/auth/actions";

export function AccountPicker({ activeId }: { activeId: DemoAccountId | null }) {
  const [pendingId, setPendingId] = useState<DemoAccountId | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function choose(accountId: DemoAccountId) {
    setPendingId(accountId);
    setError(null);
    const result = await signIn(accountId);
    if (result) {
      setError(result.message);
      setPendingId(null);
    }
  }

  return (
    <div className="space-y-3">
      {DEMO_ACCOUNT_CHOICES.map((account) => {
        const pending = pendingId === account.id;
        const active = activeId === account.id;
        return (
          <Button
            key={account.id}
            type="button"
            variant="outline"
            className="h-auto w-full justify-start px-4 py-3 text-left"
            disabled={pendingId !== null}
            aria-pressed={active}
            onClick={() => choose(account.id)}
          >
            <Building2 aria-hidden="true" />
            <span className="flex min-w-0 flex-col items-start">
              <span className="font-medium text-foreground">{account.displayName}</span>
              <span className="text-xs text-muted-foreground">Entité {account.entityName}</span>
            </span>
            <span className="ml-auto text-xs text-muted-foreground">
              {pending ? "Connexion…" : active ? "Session en cours" : "Choisir"}
            </span>
          </Button>
        );
      })}
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
