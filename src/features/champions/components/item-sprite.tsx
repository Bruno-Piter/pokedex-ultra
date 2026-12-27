import { Package } from "lucide-react";
import Image from "next/image";
import type { ChampionsItem } from "@/lib/data/champions";
import { cn } from "@/lib/utils";

const SPRITE_URL = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items";

/** Item picture from the games; tiny, so it skips the image optimizer. */
export function ItemSprite({
  item,
  className,
}: {
  item: ChampionsItem | undefined;
  className?: string;
}) {
  if (!item?.sprite) {
    return <Package aria-hidden className={cn("size-6 text-muted-foreground", className)} />;
  }
  return (
    <Image
      src={`${SPRITE_URL}/${item.sprite}.png`}
      alt=""
      width={30}
      height={30}
      unoptimized
      draggable={false}
      className={cn("image-rendering-pixelated size-7 shrink-0 object-contain", className)}
    />
  );
}
