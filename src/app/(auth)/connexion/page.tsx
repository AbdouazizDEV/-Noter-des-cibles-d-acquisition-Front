import { Suspense } from "react";
import type { Metadata } from "next";
import { AccountPicker } from "@/components/auth/account-picker";
import { LoadingState } from "@/components/feedback/loading-state";
import { GroupePonceletImage, GroupePonceletLogo } from "@/components/shared/brand-mark";
import { PageHeader } from "@/components/shared/page-header";
import { readAccountId } from "@/infrastructure/auth/session";

export const metadata: Metadata = {
  title: "Connexion",
};

export default function LoginPage() {
  return (
    <main className="grid min-h-svh bg-background lg:grid-cols-[minmax(0,1.15fr)_minmax(22rem,34rem)]">
      <section className="flex items-center justify-center px-8 py-10 lg:px-16">
        <GroupePonceletImage className="max-w-2xl" />
      </section>
      <section className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md space-y-8">
          <div className="flex justify-center">
            <GroupePonceletLogo className="max-w-56" />
          </div>
          <PageHeader
            title="Choisir un compte"
            description="Deux analystes de démonstration sont disponibles. Le profil et l’entité affichés ensuite viennent du serveur."
          />
          <Suspense fallback={<LoadingState label="Chargement des comptes." rows={2} />}>
            <AccountPickerSection />
          </Suspense>
        </div>
      </section>
    </main>
  );
}

async function AccountPickerSection() {
  const activeId = await readAccountId();
  return <AccountPicker activeId={activeId} />;
}
