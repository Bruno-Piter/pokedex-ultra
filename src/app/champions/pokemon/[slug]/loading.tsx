import { DetailHeaderFallback } from "@/features/pokemon/components/detail/detail-header-fallback";
import { DetailSkeleton } from "@/features/pokemon/components/detail/detail-skeleton";

export default function Loading() {
  return (
    <>
      <DetailHeaderFallback backHref="/champions/pokemon" />
      <DetailSkeleton tabs={5} />
    </>
  );
}
