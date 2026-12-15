import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export for GitHub Pages — no Node server at rubensousadinis.github.io.
  output: "export",
  // /blog/x/ → blog/x/index.html, which GitHub Pages serves without a rewrite.
  trailingSlash: true,
  // The on-demand image optimizer needs a server; serve the originals instead.
  images: { unoptimized: true },
};

export default nextConfig;
