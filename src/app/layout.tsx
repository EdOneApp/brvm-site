import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Loader from "@/components/Loader";
import SmoothScroll from "@/components/SmoothScroll";
import Bot from "@/components/bot/Bot";
import Cursor from "@/components/fx/Cursor";

// Polices embarquées (aucun appel à Google Fonts au moment du build).
const unbounded = localFont({ src: [{ path: "../../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2", weight: "100 900", style: "normal" }, { path: "../../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-italic.woff2", weight: "100 900", style: "italic" }], variable: "--font-unbounded", display: "swap" });
const geist = localFont({ src: "../../node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2", weight: "100 900", variable: "--font-geist", display: "swap" });
const geistMono = localFont({ src: "../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2", weight: "100 900", variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://xofa.myoctogone.com"),
  title: { default: "Xofa · La bourse de l'UEMOA (BRVM), lisible par tous", template: "%s · Xofa" },
  description: "Cours des actions, obligations et indices de la BRVM, sociétés cotées, bons plans calculés, simulateur, guide du débutant, SGI et SGO, et toutes les bourses africaines.",
  openGraph: { title: "Xofa · La bourse de l'UEMOA, lisible par tous", description: "Actions, obligations, indices de la BRVM, bons plans, simulateur et guide pour investir.", images: ["/brand/og.jpg"], type: "website", locale: "fr_FR" },
  icons: { icon: "/brand/favicon.svg" },
};
export const viewport: Viewport = { themeColor: "#06120e", width: "device-width", initialScale: 1, maximumScale: 1, userScalable: false, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${unbounded.variable} ${geist.variable} ${geistMono.variable}`}>
      <body className="xo">
        <Loader />
        <SmoothScroll />
        <Header />
        <main className="wrap" id="contenu">{children}</main>
        <Footer />
        <Bot />
        <Cursor />
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
