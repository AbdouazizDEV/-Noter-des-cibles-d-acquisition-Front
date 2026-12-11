"use client";

import { useState } from "react";
import { Notice } from "@/components/shared/notice";
import { DEMO_ACCOUNT_CHOICES, type DemoAccountId } from "@/infrastructure/auth/demo-account-choices";
import { signIn } from "@/infrastructure/auth/actions";
import { cn } from "@/lib/utils";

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
    <div>
      {DEMO_ACCOUNT_CHOICES.map((account, index) => {
        const pending = pendingId === account.id;
        const active = activeId === account.id;
        return (
          <button
            key={account.id}
            type="button"
            className={cn(
              "flex w-full items-center gap-4 border-b border-border py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60",
              active && "shadow-[inset_2px_0_0_0_var(--copper)]",
            )}
            disabled={pendingId !== null}
            aria-pressed={active}
            onClick={() => choose(account.id)}
          >
            <span className="w-8 font-heading text-2xl text-copper">{String(index + 1).padStart(2, "0")}</span>
            <span className="min-w-0">
              <span className="block font-heading text-xl">{account.displayName}</span>
              <span className="text-xs tracking-[0.14em] text-muted-foreground uppercase">{account.entityName}</span>
            </span>
            <span className="ml-auto text-xs tracking-wide text-muted-foreground uppercase">
              {pending ? "Connexion…" : active ? "En cours" : "Entrer"}
            </span>
          </button>
        );
      })}
      {error ? (
        <div className="pt-3">
          <Notice tone="alert">{error}</Notice>
        </div>
      ) : null}
    </div>
  );
}
