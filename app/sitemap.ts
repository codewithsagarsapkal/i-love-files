import { blogPosts } from '@/lib/blog';
import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://ilovefiles.in';

  // Dynamic Blog Posts URLs (Auto-updated from blog.ts)
  const blogUrls = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  // Main Static & Legal Pages
  const staticPages = [
    { url: baseUrl, changeFrequency: 'daily' as const, priority: 1.0 },
    { url: `${baseUrl}/blog`, changeFrequency: 'daily' as const, priority: 0.9 },
    { url: `${baseUrl}/about`, changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/contact`, changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: `${baseUrl}/privacy-policy`, changeFrequency: 'yearly' as const, priority: 0.3 },
    { url: `${baseUrl}/terms`, changeFrequency: 'yearly' as const, priority: 0.3 },
    { url: `${baseUrl}/disclaimer`, changeFrequency: 'yearly' as const, priority: 0.3 },
  ];

  // All Active Tool Pages
  const toolRoutes = [
    '/tools/excel-to-pdf-converter',
    '/tools/exif-cleaner',
    '/tools/html-to-image',
    '/tools/heic-to-jpg',
    '/tools/mov-to-mp4',
    '/tools/mp4-to-mov',
    '/tools/pages-to-pdf',
    '/tools/video-compressor',
    '/tools/image-bg-remover',
    '/tools/image-compressor',
    '/tools/image-converter',
    '/tools/image-resizer',
    '/tools/image-to-pdf',
    '/tools/organize-pdf',
    '/tools/pdf-compressor',
    '/tools/pdf-editor',
    '/tools/pdf-merger',
    '/tools/pdf-splitter',
    '/tools/pdf-to-excel-converter',
    '/tools/pdf-to-image',
    '/tools/protect-pdf',
    '/tools/qr-code-generator',
    '/tools/remove-pdf-pages',
    '/tools/unlock-pdf',
    '/tools/word-to-pdf',
  ];

  const toolPages = toolRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  }));

  return [
    ...staticPages.map((page) => ({
      ...page,
      lastModified: new Date(),
    })),
    ...toolPages,
    ...blogUrls,
  ];
}
// Generated once at build time (required for the static export).
export const dynamic = 'force-static';
