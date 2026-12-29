"use client";

import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";

const TEXT = defineText({ en: { back: "Back" }, pt: { back: "Voltar" }, ja: { back: "戻る" } });

/** "Back" above the content; on phones the header has its own. */
export function BackButton({ onClick }: { onClick: () => void }) {
  const t = useText(TEXT);
  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className="group h-10 gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
      {t.back}
    </Button>
  );
}
