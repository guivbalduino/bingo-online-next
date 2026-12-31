import type { NextConfig } from "next";

const isDesktopBuild =
  process.env.DESKTOP_BUILD === "1" || Boolean(process.env.TAURI_ENV_PLATFORM);
const isProd = process.env.NODE_ENV === "production";
const tauriDevHost = process.env.TAURI_DEV_HOST || "localhost";

const nextConfig: NextConfig = {
  reactCompiler: true,
  ...(isDesktopBuild
    ? {
        output: "export",
        images: {
          unoptimized: true,
        },
        // No `tauri dev`, a janela carrega o servidor do Next.
        ...(!isProd
          ? {
              assetPrefix: `http://${tauriDevHost}:3000`,
            }
          : {}),
      }
    : {}),
};

export default nextConfig;
