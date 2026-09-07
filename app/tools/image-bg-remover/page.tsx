import { Metadata } from 'next';
import ImageBgRemoverClient from './ImageBgRemoverClient';

export const metadata: Metadata = {
  title: 'Free AI Image Background Remover Online',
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
    'online background eraser',
    'ai photo cutout',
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
    title: 'Free AI Background Remover Online | ilovefiles',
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
  // Rich Structured Data for Google Rich Results (WebApplication + FAQPage)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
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
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How does the AI Background Remover work on ilovefiles?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Our tool utilizes an advanced neural network running locally in your browser via WebAssembly. It instantly scans pixel color contrasts, identifies foreground objects like humans or products, separates them from backgrounds, and outputs a transparent PNG.',
            },
          },
          {
            '@type': 'Question',
            name: 'Are my uploaded photos and private documents secure?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes, 100% secure. All image processing occurs entirely within your browser memory. Your confidential photos and personal pictures are never uploaded, stored, or viewed on any external cloud servers.',
            },
          },
          {
            '@type': 'Question',
            name: 'Do I need to install any software or plugins to use this tool?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No installation is required. ilovefiles is a fully web-based platform. You can remove backgrounds directly from any modern web browser on your desktop, laptop, tablet, or smartphone.',
            },
          },
          {
            '@type': 'Question',
            name: 'What image formats are supported for background removal?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'You can upload standard raster image formats including JPEG (.jpg, .jpeg), PNG (.png), and WebP (.webp). The output is always delivered in high-resolution lossless transparent PNG format.',
            },
          },
          {
            '@type': 'Question',
            name: 'Is there any file size limit or daily usage restriction?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'There are no daily limits, subscriptions, or credit systems. You can process and download as many images as you want completely free of cost on ilovefiles.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can I remove backgrounds from digital signatures or stamps?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Absolutely! The AI precision algorithm effortlessly isolates black/blue ink signatures and official stamps from white paper backgrounds, giving you a clean transparent layer for documents.',
            },
          },
          {
            '@type': 'Question',
            name: 'Will my original image quality and resolution be reduced?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No, our processing engine preserves your original pixel dimensions and RGB color channels without lossy compression or unwanted color degradation around edges.',
            },
          },
          {
            '@type': 'Question',
            name: 'How can I use the transparent cutout image after downloading?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Once downloaded as a PNG, you can overlay your subject onto any background color, custom graphics, marketing banners, e-commerce listings, or presentation slides using tools like Canva or Photoshop.',
            },
          },
          {
            '@type': 'Question',
            name: 'Why is the background removal process taking a few seconds?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Since the heavy AI neural model runs locally inside your browser, the processing speed depends slightly on your device RAM and CPU power. Most images finish cutting out within 2 to 4 seconds.',
            },
          },
          {
            '@type': 'Question',
            name: 'Do I need to create an account or sign up to download images?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No registration or user account is required. You can visit ilovefiles, drop your image, remove the background, and download your file instantly without signing up.',
            },
          },
        ],
      },
    ],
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