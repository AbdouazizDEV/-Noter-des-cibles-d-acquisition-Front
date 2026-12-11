import { Suspense } from "react";
import type { Metadata } from "next";
import { LoadingState } from "@/components/feedback/loading-state";
import { TargetDetailScreen } from "@/components/targets/target-detail-screen";

export const metadata: Metadata = {
  title: "Entreprise",
};

export default function TargetPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingState label="Chargement de l'entreprise." />}>
      <TargetRoute params={params} />
    </Suspense>
  );
}

async function TargetRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TargetDetailScreen id={id} />;
}
