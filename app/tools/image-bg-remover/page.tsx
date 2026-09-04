import { Metadata } from 'next';
import ImageBgRemoverClient from './ImageBgRemoverClient';

export const metadata: Metadata = {
  title: 'Free AI Background Remover Online (100% Private HD) - ilovefiles',
  description:
    'Remove image backgrounds instantly with AI. 100% free, high precision transparent PNG cutouts processed entirely in your browser with zero server uploads.',
  keywords: [
    'image background remover',
    'ai bg remover',
    'remove background online',
    'transparent png generator',
    'free photo background remover',
    'browser based bg remover',
    'hd cutout online',
    'ilovefiles bg remover',
  ],
  authors: [{ name: 'ilovefiles' }],
  creator: 'ilovefiles',
  publisher: 'ilovefiles',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: 'https://ilovefiles.in/tools/image-bg-remover',
  },
  openGraph: {
    title: 'Free AI Background Remover Online (100% Private HD) - ilovefiles',
    description:
      'Instantly remove backgrounds from photos with client-side AI. High-definition transparent PNG export, 100% private & unlimited.',
    url: 'https://ilovefiles.in/tools/image-bg-remover',
    siteName: 'ilovefiles',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free AI Background Remover Online | ilovefiles',
    description:
      'Instantly remove photo backgrounds with AI directly in your browser. 100% private & high-precision PNG cutout.',
  },
};

export default function ImageBgRemoverPage() {
  // Rich Structured Data for Google Rich Results (SoftwareApplication / WebApplication)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'AI Background Remover',
    url: 'https://ilovefiles.in/tools/image-bg-remover',
    description:
      'A free, browser-based AI background remover tool that isolates subjects and extracts transparent PNG images with high accuracy.',
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript and HTML5 support',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ImageBgRemoverClient />
    </>
  );
}