import { defineText } from "@/lib/i18n/language";

/** Move traits that abilities and items care about. */
export const MOVE_FLAG_LABELS = defineText<Record<string, string>>({
  en: {
    contact: "Makes contact",
    sound: "Sound move",
    punch: "Punch move",
    bite: "Bite move",
    slicing: "Slicing move",
    bullet: "Ball or bomb move",
    pulse: "Pulse move",
    wind: "Wind move",
    dance: "Dance move",
    powder: "Powder move",
    heal: "Healing move",
  },
  pt: {
    contact: "Faz contato",
    sound: "Golpe sonoro",
    punch: "Golpe de soco",
    bite: "Golpe de mordida",
    slicing: "Golpe cortante",
    bullet: "Golpe de bola ou bomba",
    pulse: "Golpe de pulso",
    wind: "Golpe de vento",
    dance: "Golpe de dança",
    powder: "Golpe de pó",
    heal: "Golpe de cura",
  },
  ja: {
    contact: "接触技",
    sound: "音技",
    punch: "パンチ技",
    bite: "かみつき技",
    slicing: "切る技",
    bullet: "弾の技",
    pulse: "波動技",
    wind: "風技",
    dance: "踊り技",
    powder: "粉の技",
    heal: "回復技",
  },
});
