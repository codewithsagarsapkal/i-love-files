import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin/'], // Hide internal APIs or admin panel from indexing
      },
    ],
    sitemap: 'https://ilovefiles.in/sitemap.xml',
  }
}