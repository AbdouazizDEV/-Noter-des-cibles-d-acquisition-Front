import { Skeleton } from "@/components/ui/skeleton";

type LoadingStateProps = {
  label?: string;
  rows?: number;
};

export function LoadingState({ label = "Chargement.", rows = 3 }: LoadingStateProps) {
  return (
    <div className="space-y-3" role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-12 w-full" />
      ))}
    </div>
  );
}
