"use client";

import { Header } from "@/components/layout/header";
import { useBackNavigation } from "@/hooks/use-back-navigation";

/** Header of a detail page while its content is still loading: Back already works. */
export function DetailHeaderFallback({ backHref }: { backHref?: string }) {
  const goBack = useBackNavigation(backHref);
  return <Header page={{ title: "", onBack: goBack }} />;
}
