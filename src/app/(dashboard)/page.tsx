import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Tableau de bord",
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageMeta title="Tableau de bord" />
      <PageHeader title="Tableau de bord" />
      <EmptyState
        title="Les indicateurs seront calculés ensuite"
        description="Cette page affichera uniquement des chiffres issus des cibles renvoyées pour l'entité connectée."
      />
    </div>
  );
}
