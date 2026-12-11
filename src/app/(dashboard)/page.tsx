import type { Metadata } from "next";
import { DashboardScreen } from "@/components/dashboard/dashboard-screen";
import { PageMeta } from "@/components/layout/page-meta";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Tableau de bord",
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageMeta title="Tableau de bord" />
      <PageHeader
        title="Tableau de bord"
        description="Les chiffres portent sur les cibles renvoyées pour l'entité connectée."
      />
      <DashboardScreen />
    </div>
  );
}
