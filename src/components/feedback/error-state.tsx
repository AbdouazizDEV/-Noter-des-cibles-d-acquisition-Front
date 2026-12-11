import { Button } from "@/components/ui/button";

type ErrorStateProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
};

export function ErrorState({
  title = "Impossible de charger les données",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="rounded-xl bg-card px-6 py-10 text-center ring-1 ring-destructive/30" role="alert">
      <h2 className="text-base font-medium text-foreground">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{message}</p>
      {onRetry ? (
        <Button type="button" variant="outline" className="mt-4" onClick={onRetry}>
          Réessayer
        </Button>
      ) : null}
    </div>
  );
}
