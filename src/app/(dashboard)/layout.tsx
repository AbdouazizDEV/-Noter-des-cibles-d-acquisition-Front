import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { PageMetaProvider } from "@/components/layout/page-meta";
import { LoadingState } from "@/components/feedback/loading-state";
import { SessionError } from "@/components/feedback/session-error";
import { readSession } from "@/infrastructure/auth/session";

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-svh max-w-3xl items-center px-6">
          <div className="w-full">
            <LoadingState label="Chargement de la session." rows={4} />
          </div>
        </main>
      }
    >
      <DashboardFrame>{children}</DashboardFrame>
    </Suspense>
  );
}

async function DashboardFrame({ children }: { children: React.ReactNode }) {
  const session = await readSession();

  if (session.status === "anonymous") {
    redirect("/connexion");
  }

  if (session.status === "error") {
    return (
      <main className="mx-auto flex min-h-svh max-w-lg items-center px-6">
        <SessionError message={session.message} />
      </main>
    );
  }

  return (
    <PageMetaProvider>
      <AppShell user={session.user}>{children}</AppShell>
    </PageMetaProvider>
  );
}
