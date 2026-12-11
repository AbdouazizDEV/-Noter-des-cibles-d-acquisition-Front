"use client";

import { useRouter } from "next/navigation";
import { ErrorState } from "@/components/feedback/error-state";

export function SessionError({ message }: { message: string }) {
  const router = useRouter();
  return <ErrorState message={message} onRetry={() => router.refresh()} />;
}
