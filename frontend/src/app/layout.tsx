import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fredoka/index.css";
import "@fontsource/atkinson-hyperlegible/latin-400.css";
import "@fontsource/atkinson-hyperlegible/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chigui: learn Spanish",
  description: "Spanish the way people really say it. Ask, get corrected, practise real scenes. Works without internet and without an account.",
  manifest: "/manifest.json",
  icons: { icon: "/icons/favicon-96x96.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Chigui", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0e5a58" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
