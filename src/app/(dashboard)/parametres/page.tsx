import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { PageHeader } from "@/components/shared/page-header";
import { ScoringScreen } from "@/components/scoring/scoring-screen";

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
      <PageHeader
        title="Paramètres de notation"
        description="Poids, activation et règles renvoyés par le serveur."
      />
      <ScoringScreen />
    </div>
  );
}
