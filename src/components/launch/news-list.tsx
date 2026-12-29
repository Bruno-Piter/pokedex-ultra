import { EveryLanguage } from "@/components/ui/every-language";
import { getFormat } from "@/lib/i18n/format";
import { defineText } from "@/lib/i18n/language";
import type { NewsItem } from "@/lib/news";

export const NEWS_TITLE = defineText({ en: "What's new", pt: "Novidades", ja: "更新情報" });

/** News by day, along a line. Static markup, for the entry screen and for the settings. */
export function NewsList({ items }: { items: readonly NewsItem[] }) {
  return (
    <ol className="news-days">
      {items.map(({ id, date, text }, index) => (
        <li key={id}>
          {date !== items[index - 1]?.date ? (
            <time dateTime={date}>
              <EveryLanguage
                text={{
                  en: getFormat("en").date(date, true),
                  pt: getFormat("pt").date(date, true),
                  ja: getFormat("ja").date(date, true),
                }}
              />
            </time>
          ) : null}
          <p className="glass-panel">
            <EveryLanguage text={text} />
          </p>
        </li>
      ))}
    </ol>
  );
}
