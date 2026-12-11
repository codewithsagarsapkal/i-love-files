import type { NextConfig } from "next";

// The site is built as plain static files (`npm run build` -> `out/`) and served by
// Hostinger (Apache/LiteSpeed). Anything that needs a Node server is not available:
// - URL rewrites, redirects and headers live in public/.htaccess
// - the contact form posts to public/api/contact.php
//
// Note: Cross-Origin-Embedder-Policy / Opener-Policy headers must NOT be added.
// `require-corp` blocked third-party iframes and scripts (Google AdSense ads) on every page.
// The FFmpeg engine uses the single-thread core, which does not need cross-origin isolation.
const nextConfig: NextConfig = {
  output: "export",
};

export default nextConfig;
