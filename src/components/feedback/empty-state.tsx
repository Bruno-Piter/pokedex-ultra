"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { PokeballMark } from "@/components/brand/pokeball";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
};

function WobblingPokeball() {
  return (
    <motion.div
      className="origin-bottom"
      animate={{ rotate: [0, -16, 13, -8, 0] }}
      transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.6, ease: "easeInOut" }}
    >
      <PokeballMark className="size-16" />
    </motion.div>
  );
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "flex flex-col items-center justify-center gap-3 glass-panel rounded-3xl px-6 py-14 text-center",
        className,
      )}
    >
      <WobblingPokeball />
      <div className="space-y-1">
        <p className="font-heading text-lg font-bold">{title}</p>
        {description ? (
          <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action}
    </motion.div>
  );
}
