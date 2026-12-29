import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import { AppDock } from "@/components/layout/app-dock";
import { DexShell } from "@/components/layout/dex-shell";
import { KeyboardWatcher } from "@/components/layout/keyboard-watcher";
import { LanguageSync } from "@/components/layout/language-sync";
import { NavigationTracker } from "@/components/layout/navigation-tracker";
import { OfflineBanner } from "@/components/layout/offline-banner";
import { LaunchSplash } from "@/components/launch/launch-splash";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LAUNCH_SCRIPT } from "@/lib/launch";
import { DEFAULT_THEME, getTheme } from "@/lib/theme";
import { MotionProvider } from "@/providers/motion-provider";
import { PwaProvider } from "@/providers/pwa-provider";
import { QueryProvider } from "@/providers/query-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Display face: headings use its wide cut (see .font-heading in globals.css). */
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const APP_NAME = "Pokédex Ultra";
const APP_DESCRIPTION =
  "Every Pokémon with stats, moves and evolutions, plus a Pokémon Champions mode: tier list, meta builds, teams, moves and items.";

export const metadata: Metadata = {
  applicationName: APP_NAME,
  title: {
    default: APP_NAME,
    template: `%s · ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: APP_NAME,
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: getTheme(DEFAULT_THEME).shell,
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme={DEFAULT_THEME}
      className={`${geistSans.variable} ${geistMono.variable} ${archivo.variable} bg-background antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: LAUNCH_SCRIPT }} />
      </head>
      <body className="bg-mesh min-h-dvh font-sans">
        <LaunchSplash />
        <PwaProvider>
          <ThemeProvider>
            <QueryProvider>
              <MotionProvider>
                <TooltipProvider delay={250}>
                  {children}
                  <DexShell />
                  <AppDock />
                  <OfflineBanner />
                  <NavigationTracker />
                  <KeyboardWatcher />
                  <LanguageSync />
                </TooltipProvider>
              </MotionProvider>
            </QueryProvider>
          </ThemeProvider>
        </PwaProvider>
      </body>
    </html>
  );
}
