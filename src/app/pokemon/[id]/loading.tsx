import { DetailSkeleton } from "@/features/pokemon/components/detail/detail-skeleton";
import { DetailHeaderFallback } from "@/features/pokemon/components/detail/detail-header-fallback";

export default function Loading() {
  return (
    <>
      <DetailHeaderFallback />
      <DetailSkeleton />
    </>
  );
}
