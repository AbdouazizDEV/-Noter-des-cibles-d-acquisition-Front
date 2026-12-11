import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Panel({
  children,
  className,
  alert = false,
}: {
  children: ReactNode;
  className?: string;
  alert?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card px-5 py-5 shadow-[inset_0_2px_0_0_var(--copper)]",
        alert && "border-destructive/40 shadow-[inset_0_2px_0_0_var(--destructive)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
