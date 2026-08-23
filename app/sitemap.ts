import { blogPosts } from '@/lib/blog';
import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://ilovefiles.in';

  // Dynamic Blog Posts URLs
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
    { url: `${baseUrl}/pricing`, changeFrequency: 'weekly' as const, priority: 0.8 },
    { url: `${baseUrl}/privacy-policy`, changeFrequency: 'yearly' as const, priority: 0.3 },
    { url: `${baseUrl}/terms`, changeFrequency: 'yearly' as const, priority: 0.3 },
    { url: `${baseUrl}/disclaimer`, changeFrequency: 'yearly' as const, priority: 0.3 },
  ];

  // Important Tool Pages for Direct Search Indexing
  const toolPages = [
    '/tools/pdf-to-image',
    '/tools/compress-pdf',
    '/tools/merge-pdf',
    '/tools/image-to-pdf',
    '/tools/split-pdf',
    '/tools/image-converter',
    '/tools/compress-image',
    '/tools/heic-to-jpg',
    '/tools/resize-image',
  ].map((toolRoute) => ({
    url: `${baseUrl}${toolRoute}`,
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