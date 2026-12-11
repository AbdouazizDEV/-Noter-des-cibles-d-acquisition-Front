import type { ReactNode } from "react";

export function TableFrame({ children }: { children: ReactNode }) {
  return <div className="w-full overflow-x-auto">{children}</div>;
}
