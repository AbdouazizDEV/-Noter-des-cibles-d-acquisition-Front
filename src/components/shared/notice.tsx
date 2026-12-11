import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Notice({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "alert";
}) {
  return (
    <p className={cn("text-sm", tone === "alert" ? "text-destructive" : "text-foreground")} role={tone === "alert" ? "alert" : "status"}>
      {children}
    </p>
  );
}
