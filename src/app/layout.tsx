import type { Metadata, Viewport } from "next";
import {
  Fredoka,
  Geist_Mono,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Literata,
  Nunito,
  Outfit,
  Playfair_Display,
  Syne,
} from "next/font/google";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import "./globals.css";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-mono",
  subsets: ["latin"],
});

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fontVariables = [
  fredoka.variable,
  nunito.variable,
  playfair.variable,
  literata.variable,
  plexMono.variable,
  plexSans.variable,
  syne.variable,
  outfit.variable,
  geistMono.variable,
].join(" ");

export const metadata: Metadata = {
  title: "Bingo — Sorteador",
  description:
    "Sorteador local de bingo clássico (1–75). Sorteie, marque a grade e anuncie os números no dispositivo.",
  applicationName: "Bingo",
  appleWebApp: {
    capable: true,
    title: "Bingo",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#0e1524",
  colorScheme: "dark light",
};

const themeBootScript = `(function(){try{var r=localStorage.getItem("bingoPreferences");var t="contrast";var f="festa";if(r){var p=JSON.parse(r);if(p&&(p.theme==="felt"||p.theme==="hall"||p.theme==="contrast"||p.theme==="paper"||p.theme==="sky"||p.theme==="mint"))t=p.theme;if(p&&(p.font==="festa"||p.font==="jornal"||p.font==="placar"||p.font==="urbana"))f=p.font;}document.documentElement.dataset.theme=t;document.documentElement.dataset.font=f;}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      data-theme="contrast"
      data-font="festa"
      className={fontVariables}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="antialiased">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
