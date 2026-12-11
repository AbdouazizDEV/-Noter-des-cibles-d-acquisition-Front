import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Entreprises",
};

export default function TargetsPage() {
  return (
    <div className="space-y-6">
      <PageMeta
        title="Entreprises"
        breadcrumbs={[{ label: "Tableau de bord", href: "/" }, { label: "Entreprises" }]}
      />
      <PageHeader title="Entreprises" />
      <EmptyState
        title="La liste des cibles arrive à l'étape suivante"
        description="Elle reprendra la recherche, la pagination et le tri réellement proposés par l'API."
      />
    </div>
  );
}
