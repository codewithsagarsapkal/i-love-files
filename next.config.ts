import type { NextConfig } from "next";

// Blog posts removed in the content cleanup (duplicates / off-topic) -> closest remaining post.
// NOTE: when the site moves to a static export on Hostinger, `redirects()` is not supported there.
// Move these into public/.htaccess as `Redirect 301 /blog/<old> /blog/<new>` lines at that time.
const REMOVED_BLOG_POSTS: Record<string, string> = {
  'webp-vs-png-vs-jpeg-vs-avif-image-format-guide': '/blog/the-ultimate-guide-to-web-image-formats-webp-jpg-png',
  'ultimate-guide-to-image-formats-webp-png-jpg-avif': '/blog/the-ultimate-guide-to-web-image-formats-webp-jpg-png',
  'ultimate-guide-web-image-optimization-webp-avif-compression': '/blog/the-ultimate-guide-to-web-image-formats-webp-jpg-png',
  'how-to-compress-pdf-on-mobile-free': '/blog/how-to-compress-pdf-without-losing-quality',
  'ultimate-guide-pdf-engineering-compression-encryption-wasm-pdfjs': '/blog/how-to-compress-pdf-without-losing-quality',
  'mastering-pdf-workflows-merge-compress-convert-protect-guide': '/blog/how-to-organize-split-and-merge-pdfs-for-business',
  'how-to-organize-pdf-pages-online-free': '/blog/how-to-organize-split-and-merge-pdfs-for-business',
  'how-to-split-pdf-files-extract-pages': '/blog/how-to-remove-pages-from-pdf-and-split-pdf-files',
  'ultimate-developer-utility-guide-json-base64': '/blog',
  'pdf-security-guide-client-side-vs-cloud-tools': '/blog/why-client-side-file-processing-is-more-secure',
};

// Note: Cross-Origin-Embedder-Policy / Opener-Policy headers were removed on purpose.
// `require-corp` blocked third-party iframes and scripts (Google AdSense ads) on every page.
// The FFmpeg engine uses the single-thread core, which does not need cross-origin isolation.
const nextConfig: NextConfig = {
  async redirects() {
    return Object.entries(REMOVED_BLOG_POSTS).map(([slug, destination]) => ({
      source: `/blog/${slug}`,
      destination,
      permanent: true,
    }));
  },
};

export default nextConfig;
