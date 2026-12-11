import { Suspense } from "react";
import type { Metadata } from "next";
import { AccountPicker } from "@/components/auth/account-picker";
import { LoadingState } from "@/components/feedback/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { readAccountId } from "@/infrastructure/auth/session";

export const metadata: Metadata = {
  title: "Connexion",
};

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center gap-8 px-6 py-16">
      <PageHeader
        eyebrow="Groupe Poncelet"
        title="Choisir un compte"
        description="Deux analystes de démonstration sont disponibles. Le profil et l'entité affichés ensuite viennent du serveur."
      />
      <Suspense fallback={<LoadingState label="Chargement des comptes." rows={2} />}>
        <AccountPickerSection />
      </Suspense>
    </main>
  );
}

async function AccountPickerSection() {
  const activeId = await readAccountId();
  return <AccountPicker activeId={activeId} />;
}
