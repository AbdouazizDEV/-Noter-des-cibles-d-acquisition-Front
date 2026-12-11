import { Button } from "@/components/ui/button";
import { Panel } from "@/components/shared/panel";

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
    <Panel alert className="px-6 py-10 text-center" >
      <div role="alert">
        <h2 className="text-xl font-normal">{title}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{message}</p>
        {onRetry ? (
          <Button type="button" variant="outline" className="mt-4" onClick={onRetry}>
            Réessayer
          </Button>
        ) : null}
      </div>
    </Panel>
  );
}
