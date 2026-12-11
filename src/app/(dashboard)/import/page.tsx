import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Import CSV",
};

export default function ImportPage() {
  return (
    <div className="space-y-6">
      <PageMeta
        title="Import CSV"
        breadcrumbs={[{ label: "Tableau de bord", href: "/" }, { label: "Import CSV" }]}
      />
      <PageHeader title="Import CSV" />
      <EmptyState
        title="L'import n'est pas encore disponible"
        description="Le fichier sera envoyé tel que l'API l'attend, puis le résultat réel sera affiché."
      />
    </div>
  );
}
