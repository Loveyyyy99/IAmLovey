import type { NextConfig } from "next";

/* A fully static site: `npm run build` writes plain HTML, CSS and JS to ./out.
   GitHub Pages serves a project site from /<repo-name>, so the deploy workflow sets PAGES_BASE_PATH (e.g. /IAmLovey).
   Leave it unset for Vercel, Netlify or a custom domain. */
const basePath = process.env.PAGES_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
