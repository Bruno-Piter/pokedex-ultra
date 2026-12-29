"use client";

import { Drawer } from "@base-ui/react/drawer";
import { X } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, type ReactNode } from "react";
import { useCloseOnBack } from "@/hooks/use-close-on-back";
import { defineText } from "@/lib/i18n/language";
import { useText } from "@/lib/i18n/use-language";
import { getTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const TEXT = defineText({
  en: { close: "Close" },
  pt: { close: "Fechar" },
  ja: { close: "閉じる" },
});

/** Closes the sheet it is rendered in. */
export const SheetClose = Drawer.Close;

type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Runs when the open or close animation ends. */
  onOpenChangeComplete?: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  /** Shown beside the title. */
  media?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Bottom sheet: swipe down, tap outside, go back or press Escape to close. */
export function Sheet({
  open,
  onOpenChange,
  onOpenChangeComplete,
  title,
  description,
  media,
  footer,
  children,
  className,
}: SheetProps) {
  const t = useText(TEXT);
  useCloseOnBack(open, () => onOpenChange(false));

  // Android app: the phone's buttons are now over the sheet, not over the bottom of the device.
  const { theme } = useTheme();
  useEffect(() => {
    if (!open) return;
    const { scheme, darkButtons } = getTheme(theme);
    window.PokedexUltraApp?.setDarkButtons(scheme === "light");
    return () => window.PokedexUltraApp?.setDarkButtons(darkButtons);
  }, [open, theme]);

  return (
    <Drawer.Root
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
      swipeDirection="down"
    >
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-[80] bg-black/60 opacity-[calc(1-var(--drawer-swipe-progress,0))] backdrop-blur-[2px] transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 data-[swiping]:duration-0" />
        <Drawer.Viewport className="fixed inset-0 z-[90] flex items-end justify-center">
          <Drawer.Popup
            className={cn(
              "relative flex max-h-[90dvh] w-full max-w-lg flex-col rounded-t-4xl border border-b-0 border-border bg-popover text-popover-foreground shadow-[0_-20px_60px_-20px_rgb(0_0_0/0.6)] outline-none [transform:translateY(var(--drawer-swipe-movement-y,0px))] transition-transform duration-[450ms] ease-[cubic-bezier(0.32,0.72,0,1)] data-[ending-style]:[transform:translateY(110%)] data-[ending-style]:duration-[calc(var(--drawer-swipe-strength,1)*400ms)] data-[starting-style]:[transform:translateY(110%)] data-[swiping]:duration-0 data-[swiping]:select-none lg:mb-6 lg:rounded-4xl lg:border-b",
              className,
            )}
          >
            <div className="flex shrink-0 justify-center pt-3 pb-1" aria-hidden>
              <span className="h-1.5 w-11 rounded-full bg-muted-foreground/30" />
            </div>

            <div className="flex shrink-0 items-center gap-3 px-5 pt-1 pb-3">
              {media}
              <div className="min-w-0 flex-1">
                <Drawer.Title className="font-heading text-lg leading-tight font-bold text-balance">
                  {title}
                </Drawer.Title>
                {description ? (
                  <Drawer.Description className="mt-0.5 text-xs text-muted-foreground" render={<div />}>
                    {description}
                  </Drawer.Description>
                ) : null}
              </div>
              <Drawer.Close
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
                aria-label={t.close}
              >
                <X className="size-5" />
              </Drawer.Close>
            </div>

            <Drawer.Content className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-border/60 px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              {children}
            </Drawer.Content>

            {footer ? (
              <div className="flex shrink-0 gap-2 border-t border-border/60 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                {footer}
              </div>
            ) : null}
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
