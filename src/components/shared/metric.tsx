import type { ReactNode } from "react";

export function MetricGrid({ children }: { children: ReactNode }) {
  return <dl className="grid gap-4 text-sm sm:grid-cols-3">{children}</dl>;
}

export function Metric({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-l-2 border-copper pl-3">
      <dt className="text-[0.68rem] tracking-[0.14em] text-muted-foreground uppercase">{label}</dt>
      <dd className="mt-1 text-base">{children}</dd>
    </div>
  );
}
