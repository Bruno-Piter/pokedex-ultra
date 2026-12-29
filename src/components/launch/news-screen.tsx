import { DexLights, Lens } from "@/components/brand/lens";
import { NEWS_TITLE, NewsList } from "@/components/launch/news-list";
import { EveryLanguage } from "@/components/ui/every-language";
import { defineText } from "@/lib/i18n/language";
import { ENTRY_NEWS } from "@/lib/news";

const CONTINUE = defineText({
  en: "Tap anywhere to continue",
  pt: "Toque em qualquer lugar para continuar",
  ja: "画面をタップして続ける",
});

/**
 * The news, inside the screen of the current Pokédex. The script in lib/launch.ts
 * shows it, leaves out the old ones, gives it its role and answers to the tap.
 */
export function NewsScreen() {
  return (
    <div className="news" aria-modal aria-labelledby="news-title" suppressHydrationWarning>
      <div className="shell" aria-hidden />
      <div className="shell-top news-top pt-safe">
        <div className="mx-auto flex h-14 max-w-[96rem] items-center px-safe lg:h-16">
          <div className="brand" aria-hidden>
            <span className="brand-mark relative block">
              <Lens />
            </span>
            <span className="brand-name font-heading text-[1.05rem] font-extrabold tracking-tight sm:text-lg">
              Pokédex <span className="text-(--shell-accent)">Ultra</span>
            </span>
            <DexLights />
          </div>
        </div>
        <div className="mx-auto max-w-[96rem] px-safe pt-1 pb-2.5">
          <h2 id="news-title" className="news-title font-heading">
            <EveryLanguage text={NEWS_TITLE} />
          </h2>
        </div>
        <span aria-hidden className="shell-lip" />
      </div>
      <div className="news-list px-safe" role="region" aria-labelledby="news-title" tabIndex={0}>
        <NewsList items={ENTRY_NEWS} />
      </div>
      <div className="news-bottom">
        <span aria-hidden className="shell-lip shell-lip-bottom" />
        <button type="button" className="news-key">
          <EveryLanguage text={CONTINUE} />
        </button>
      </div>
    </div>
  );
}
