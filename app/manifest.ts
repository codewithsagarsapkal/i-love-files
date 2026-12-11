import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'iLoveFiles - Free Online File Tools',
    short_name: 'iLoveFiles',
    description:
      'Free online tools to convert, compress, and manage files easily.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#2563eb',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
// Generated once at build time (required for the static export).
export const dynamic = 'force-static';
