import { LANGUAGES, type Language, type Localized } from "@/lib/i18n/language";

/** Numbers and dates as each language writes them. */
function createFormat(language: Language) {
  const { locale } = LANGUAGES[language];
  const whole = new Intl.NumberFormat(locale);
  const upToOneDecimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const oneDecimal = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const shortDate = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" });
  const fullDate = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return {
    number: (value: number) => whole.format(value),

    /** Always one decimal: "1.7". */
    decimal: (value: number) => oneDecimal.format(value),

    /** One decimal only when there is one: "12.5", "50". */
    compact: (value: number) => upToOneDecimal.format(value),

    /** "57%" from 0.57, with one decimal below 10% ("6.3%"). */
    share(share: number) {
      const percent = share * 100;
      if (percent > 0 && percent < 0.1) return `<${oneDecimal.format(0.1)}%`;
      return `${percent < 9.95 ? upToOneDecimal.format(percent) : Math.round(percent)}%`;
    },

    /** Win rates sit close together, so they always keep one decimal. */
    winRate: (rate: number | null) => (rate === null ? "—" : `${oneDecimal.format(rate * 100)}%`),

    date(date: string, withYear = false) {
      // A bare "2026-12-02" would be read as UTC and could show the day before.
      const parsed = new Date(date.length === 10 ? `${date}T12:00:00` : date);
      return (withYear ? fullDate : shortDate).format(parsed);
    },

    /** "1st", "1º" in Portuguese or "1位" in Japanese. */
    placing(placing: number) {
      if (language === "pt") return `${placing}º`;
      if (language === "ja") return `${placing}位`;
      const teens = placing % 100 >= 11 && placing % 100 <= 13;
      const suffix = teens ? "th" : (["th", "st", "nd", "rd"][placing % 10] ?? "th");
      return `${placing}${suffix}`;
    },
  };
}

export type Format = ReturnType<typeof createFormat>;

const FORMATS: Localized<Format> = {
  en: createFormat("en"),
  pt: createFormat("pt"),
  ja: createFormat("ja"),
};

export function getFormat(language: Language): Format {
  return FORMATS[language];
}
