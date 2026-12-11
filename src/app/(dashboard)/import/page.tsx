import type { Metadata } from "next";
import { ImportScreen } from "@/components/import/import-screen";
import { PageMeta } from "@/components/layout/page-meta";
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
      <PageHeader title="Import CSV" description="Le fichier est envoyé tel quel. Le résultat affiché est celui de l'API." />
      <ImportScreen />
    </div>
  );
}
