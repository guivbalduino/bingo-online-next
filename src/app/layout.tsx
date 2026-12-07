import type { Metadata } from "next";
import { Bebas_Neue, Figtree, Geist_Mono } from "next/font/google";
import "./globals.css";

const display = Bebas_Neue({
  weight: "400",
  variable: "--font-display",
  subsets: ["latin"],
});

const body = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bingo — Sorteador",
  description:
    "Sorteador local de bingo clássico (1–75). Sorteie, marque a grade e anuncie os números no dispositivo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${display.variable} ${body.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
