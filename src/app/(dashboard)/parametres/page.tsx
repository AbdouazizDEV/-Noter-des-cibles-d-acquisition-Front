import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Paramètres de notation",
};

export default function ScoringParametersPage() {
  return (
    <div className="space-y-6">
      <PageMeta
        title="Paramètres de notation"
        breadcrumbs={[{ label: "Tableau de bord", href: "/" }, { label: "Paramètres de notation" }]}
      />
      <PageHeader title="Paramètres de notation" />
      <EmptyState
        title="Les critères seront lus depuis l'API"
        description="Les poids et les conditions affichés ici seront ceux renvoyés par le serveur, pas une copie figée."
      />
    </div>
  );
}
