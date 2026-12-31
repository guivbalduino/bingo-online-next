import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bingo — Sorteador",
    short_name: "Bingo",
    description:
      "Sorteador local de bingo clássico (1–75). Sorteie, marque a grade e anuncie os números no dispositivo.",
    start_url: "/",
    display: "standalone",
    background_color: "#070b14",
    theme_color: "#0e1524",
    lang: "pt-BR",
    orientation: "any",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
