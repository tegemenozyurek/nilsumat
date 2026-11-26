import type { NextConfig } from "next";
import path from "path";

/** GitHub Pages: proje kökü `/<repo>`; Actions’ta GITHUB_REPOSITORY otomatik gelir. */
const isProd = process.env.NODE_ENV === "production";
const repoSlug = process.env.GITHUB_REPOSITORY?.split("/")[1];
// Firebase Hosting (nilsumat.web.app) kökten yayınlanır: BASE_PATH="" ile build alınır.
const ghPagesBase =
  process.env.BASE_PATH ?? (repoSlug ? `/${repoSlug}` : "/nilsumat");
const basePath = isProd ? ghPagesBase : "";

const nextConfig: NextConfig = {
  /**
   * Birden fazla package-lock.json olduğu için Next.js çalışma dizinini
   * yanlış tahmin ediyordu. Bu ayarlar, kök dizini net bir şekilde
   * bu projenin bulunduğu klasör olarak işaretler ve uyarıyı kaldırır.
   */
  outputFileTracingRoot: path.join(__dirname),
  turbopack: {
    root: path.join(__dirname),
  },
  // GitHub Pages için static export
  output: "export",
  // Repo adına göre basePath (yalnızca production build; dev’de kök /)
  basePath,
  assetPrefix: basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // Trailing slash için
  trailingSlash: true,
  // Görsel optimizasyonu devre dışı (static export için gerekli)
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
