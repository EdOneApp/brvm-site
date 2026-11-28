import type { NextConfig } from "next";

// Export statique pour GitHub Pages. trailingSlash: false => /actions.html,
// /detail.html… : les anciennes adresses du site restent valides.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: false,
  images: { unoptimized: true },
  reactStrictMode: true,
};
export default nextConfig;
