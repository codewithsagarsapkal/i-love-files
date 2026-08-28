import Metadata from 'next';
import ImageResizerClient from './ImageResizerClient';

// Canonical base URL
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ilovefiles.com';

// 1. Next.js App Router Metadata Export (SEO)
export const metadata = {
  title: 'Free Online Image Resizer in KB, MB, CM & Pixels | I Love Files',
  description: 'Resize image to 20kb, 50kb, 100kb, or 200kb instantly. Free online bulk image resizer in pixels, cm & inches with zero quality loss. 100% private browser processing.',
  keywords: [
    'image resizer in kb',
    'resize image to 20kb',
    'image resizer 50kb',
    'image resizer 100kb',
    'image resizer 200kb',
    'image resizer in mb',
    'image resizer in cm',
    'image resizer in pixels',
    'simple image resizer',
    'bulk image resizer',
    'pi7 image resize',
    'ip7 image resizer',
    'adobe image resizer',
    'ai image resizer',
    'image dimension resizer',
    'i love files image resizer'
  ],
  alternates: {
    canonical: `${baseUrl}/image-resizer`,
  },
  openGraph: {
    title: 'Free Online Image Resizer in KB, MB, CM & Pixels - I Love Files',
    description: 'Resize single or bulk photos in KB, MB, CM, or pixels instantly. Private in-browser image resizing tool.',
    url: `${baseUrl}/image-resizer`,
    siteName: 'I Love Files',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Online Image Resizer in KB & Pixels - I Love Files',
    description: 'Change image dimensions and scale file sizes instantly in your browser.',
  },
};

export default function ImageResizerPage() {
  // 2. Structured FAQ Schema (JSON-LD) for Google SERP Rich Results
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'How to resize images online in KB, pixels, or CM on I Love Files?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Upload your photo into I Love Files Image Resizer, enter your custom dimensions in pixels or select scale percentages/social media presets, and click the "Resize Now" button. You can adjust dimensions instantly for any photo or document.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Can I resize image to 20kb, 50kb, 100kb, or 200kb for official forms?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes! By scaling down pixel dimensions or applying smaller dimension values (e.g., 200x200 or 300x300 pixels), you can easily resize image to 20kb, 50kb, 100kb, or 200kb required for online registration, government portals, and exam applications.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Is bulk image resizer available on I Love Files?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Absolutely. I Love Files Simple Image Resizer allows you to batch upload multiple images at once and resize all of them simultaneously with a single click. Download all resized files individually or as a single ZIP folder.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Will image quality be lost after resizing pixels or dimensions?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'No. Our pixel image resizer uses modern browser canvas rendering algorithms to maintain high color accuracy, clarity, and resolution balance without blurring your photos.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Why choose I Love Files over Adobe image resizer or Pi7 image resizer?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Unlike traditional converters or pi7/ip7 image resizers that upload files to slow server queues, I Love Files processes everything 100% locally inside your web browser. It is faster, free, unlimited, and totally private.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Are my uploaded photos safe and private?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes, 100% private and secure. Your images are never transmitted to any cloud server or third-party database. All processing happens entirely within your device browser memory.'
        }
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <ImageResizerClient />
    </>
  );
}