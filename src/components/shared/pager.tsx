import { Button } from "@/components/ui/button";

export function Pager({
  page,
  pageCount,
  onPage,
}: {
  page: number;
  pageCount: number;
  onPage: (page: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">
        Page {page} sur {pageCount}
      </p>
      <div className="flex gap-2">
        <Button type="button" variant="outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Page précédente
        </Button>
        <Button type="button" variant="outline" disabled={page >= pageCount} onClick={() => onPage(page + 1)}>
          Page suivante
        </Button>
      </div>
    </div>
  );
}
