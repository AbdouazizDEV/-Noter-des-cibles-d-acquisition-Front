import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageHeader } from "@/components/shared/page-header";
import { TargetListScreen } from "@/components/targets/target-list-screen";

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
      <PageHeader title="Entreprises" description="Recherche, tri et pagination proposés par l'API." />
      <TargetListScreen />
    </div>
  );
}
