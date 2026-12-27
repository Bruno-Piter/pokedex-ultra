import type { Metadata } from "next";
import { Suspense } from "react";
import { ChampionsDetailView } from "@/features/champions/components/detail/champions-detail-view";
import Loading from "./loading";

type PageProps = {
  params: Promise<{ slug: string }>;
};

/** Rendered on the first visit and then cached, like /pokemon/[id]. */
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const name = decodeURIComponent(slug)
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
  return {
    title: `${name} in Champions`,
    description: `Tier, builds, moves, items and teams of ${name} in Pokémon Champions.`,
  };
}

export default async function ChampionsPokemonDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return (
    <Suspense fallback={<Loading />}>
      <ChampionsDetailView slug={slug} />
    </Suspense>
  );
}
