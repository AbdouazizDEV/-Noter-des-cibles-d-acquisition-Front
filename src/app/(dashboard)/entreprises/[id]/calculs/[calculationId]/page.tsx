import { Suspense } from "react";
import type { Metadata } from "next";
import { LoadingState } from "@/components/feedback/loading-state";
import { CalculationScreen } from "@/components/targets/calculation-screen";

export const metadata: Metadata = {
  title: "Calcul",
};

export default function CalculationPage({
  params,
}: {
  params: Promise<{ id: string; calculationId: string }>;
}) {
  return (
    <Suspense fallback={<LoadingState label="Chargement du calcul." />}>
      <CalculationRoute params={params} />
    </Suspense>
  );
}

async function CalculationRoute({
  params,
}: {
  params: Promise<{ id: string; calculationId: string }>;
}) {
  const { id, calculationId } = await params;
  return <CalculationScreen targetId={id} calculationId={calculationId} />;
}
