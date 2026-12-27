import type { ComponentType } from "react";
import type { ThemeId } from "@/lib/theme";

function KantoIcon() {
  return (
    <>
      <rect width="48" height="64" rx="7" fill="#d3212e" />
      <path d="M0 20h20l6-6h22v43a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7Z" fill="#b91726" />
      <path d="M0 20h20l6-6h22" fill="none" stroke="#7d0b17" strokeWidth="1.5" />
      <circle cx="11" cy="10" r="6.5" fill="#fff" />
      <circle cx="11" cy="10" r="4.6" fill="#1f8df0" />
      <circle cx="9.6" cy="8.4" r="1.4" fill="#fff" />
      <circle cx="22" cy="6.5" r="1.5" fill="#ff8a80" />
      <circle cx="27" cy="6.5" r="1.5" fill="#ffd23b" />
      <circle cx="32" cy="6.5" r="1.5" fill="#5fe07b" />
      <circle cx="25" cy="41" r="11.5" fill="none" stroke="#8a101d" strokeWidth="1.8" />
      <path d="M13.5 41h7.5M29 41h7.5" stroke="#8a101d" strokeWidth="1.8" />
      <circle cx="25" cy="41" r="4" fill="none" stroke="#8a101d" strokeWidth="1.8" />
      <path d="M8 37.5 3 41l5 3.5Z" fill="#ffd33d" />
    </>
  );
}

function SinnohIcon() {
  return (
    <>
      <rect width="48" height="64" rx="7" fill="#c9d4e8" />
      <path d="M48 34v23a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7V46Z" fill="#ecd3e2" />
      <rect x="9" y="4" width="30" height="4" rx="2" fill="#7f8cab" />
      <circle cx="24" cy="34" r="15" fill="none" stroke="#d6679b" strokeWidth="2.6" />
      <path d="M9 34h7M32 34h7" stroke="#d6679b" strokeWidth="2.6" />
      <path d="m24 24.5 6.7 2.8 2.8 6.7-2.8 6.7-6.7 2.8-6.7-2.8-2.8-6.7 2.8-6.7Z" fill="#1677d2" />
      <path d="m24 28.5 3.9 1.6 1.6 3.9-1.6 3.9-3.9 1.6-3.9-1.6-1.6-3.9 1.6-3.9Z" fill="#9be2ff" />
      <rect x="18" y="57" width="12" height="3" rx="1.5" fill="#d6679b" />
    </>
  );
}

function RotomIcon() {
  return (
    <>
      <rect width="48" height="64" rx="7" fill="#0f1833" />
      <path d="m24 5-6 10h4l-2 7 9-10h-4l3-7Z" fill="#7fdfff" />
      <path d="M13 20c5-3 17-3 22 0 5 3 7 9 7 16v11c0 6-3 9-9 10H15c-6-1-9-4-9-10V36c0-7 2-13 7-16Z" fill="#ff7436" />
      <rect x="10.5" y="37" width="27" height="15" rx="3" fill="#0f1833" />
      <circle cx="17" cy="29" r="4" fill="#fff" />
      <circle cx="31" cy="29" r="4" fill="#fff" />
      <circle cx="17" cy="29" r="2.2" fill="#1f86f5" />
      <circle cx="31" cy="29" r="2.2" fill="#1f86f5" />
    </>
  );
}

function UltraIcon() {
  return (
    <>
      <rect width="48" height="64" rx="7" fill="#0b1024" />
      <path d="M24 32V0M24 32 48 18M24 32 48 46M24 32V64M24 32 0 46M24 32 0 18" stroke="#6b5bd8" strokeOpacity="0.7" strokeWidth="1" />
      <circle cx="24" cy="32" r="14.5" fill="#0b1024" stroke="#8b6bff" strokeWidth="1.5" strokeDasharray="17 6" />
      <circle cx="24" cy="32" r="10.5" fill="#141b40" stroke="#4fe3ff" strokeWidth="2.2" />
      <path d="m24 26.5 4.8 2.75v5.5L24 37.5l-4.8-2.75v-5.5Z" fill="none" stroke="#7ff6ff" strokeWidth="1.4" />
      <circle cx="24" cy="32" r="1.8" fill="#e2fdff" />
    </>
  );
}

const ICONS: Record<ThemeId, ComponentType> = {
  kanto: KantoIcon,
  sinnoh: SinnohIcon,
  rotom: RotomIcon,
  ultra: UltraIcon,
};

/** Small drawing of each closed Pokédex, for the theme menu. */
export function DexIcon({ dex, className }: { dex: ThemeId; className?: string }) {
  const Icon = ICONS[dex];
  return (
    <svg viewBox="0 0 48 64" aria-hidden className={className}>
      <Icon />
    </svg>
  );
}
