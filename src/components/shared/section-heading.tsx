import type { ReactNode } from "react";

export function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3 border-b border-border pb-2">
      <h2 className="text-xl font-normal tracking-tight">{title}</h2>
      {action}
    </div>
  );
}
