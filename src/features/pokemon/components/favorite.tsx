"use client";

import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { toggleFavorite, useFavorites } from "@/features/pokemon/state/favorites";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: {
    favorite: "Favorite",
    add: (name: string) => `Add ${name} to favorites`,
    remove: (name: string) => `Remove ${name} from favorites`,
  },
  pt: {
    favorite: "Favorito",
    add: (name) => `Adicionar ${name} aos favoritos`,
    remove: (name) => `Remover ${name} dos favoritos`,
  },
  ja: {
    favorite: "お気に入り",
    add: (name) => `${name}をお気に入りに追加`,
    remove: (name) => `${name}をお気に入りから外す`,
  },
});

type FavoriteButtonProps = {
  id: number;
  name: string;
  className?: string;
};

/** Heart that keeps a Pokémon among the favorites, on this device. */
export function FavoriteButton({ id, name, className }: FavoriteButtonProps) {
  const t = useText(TEXT);
  const active = useFavorites().has(id);
  const label = active ? t.remove(name) : t.add(name);
  return (
    <button
      type="button"
      onClick={() => toggleFavorite(id)}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={cn(
        "flex size-13 items-center justify-center rounded-full bg-black/45 text-white ring-2 ring-white/35 transition-[scale,background-color] outline-none ring-inset hover:bg-black/60 focus-visible:ring-4 focus-visible:ring-white active:scale-92",
        className,
      )}
    >
      <motion.span
        key={String(active)}
        initial={{ scale: active ? 0.4 : 0.8 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 14 }}
        className="flex"
      >
        <Heart className={cn("size-6", active && "fill-[#ff4d6d] text-[#ff4d6d]")} />
      </motion.span>
    </button>
  );
}

/** Marks a favorite in the lists. */
export function FavoriteMark({ id, className }: { id: number; className?: string }) {
  const t = useText(TEXT);
  if (!useFavorites().has(id)) return null;
  return (
    <span title={t.favorite} className={cn("flex shrink-0", className)}>
      <Heart aria-label={t.favorite} className="size-full fill-current" />
    </span>
  );
}
