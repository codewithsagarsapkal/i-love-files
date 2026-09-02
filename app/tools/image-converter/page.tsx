import { Metadata } from 'next';
import ImageConverterClient from './ImageConverterClient';

export const metadata: Metadata = {
  title: 'Free Image Converter Online - Convert JPG, PNG, WEBP, ICO',
  description: 'Convert JPG to PNG, WEBP to JPG, PNG to ICO, and 4K images instantly in your browser. 100% private, free, fast online image converter with zero quality loss.',
  keywords: [
    'jpeg to png converter',
    'webp to jpg converter',
    'webp to png converter',
    'png to jpg converter',
    'png to ico converter',
    '4k image converter',
    'high resolution image converter',
    'image converter free',
    'i love files image converter'
  ],
  alternates: {
    canonical: 'https://ilovefiles.com/tools/image-converter',
  },
  openGraph: {
    title: 'Free Image Converter Online - Convert JPG, PNG, WEBP, ICO | iLoveFiles',
    description: 'Convert JPG to PNG, WEBP to JPG, PNG to ICO instantly with zero quality loss. 100% private browser conversion.',
    url: 'https://ilovefiles.com/tools/image-converter',
    siteName: 'I Love Files',
    type: 'website',
  },
};

export default function ImageConverterPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'How to convert images using I Love Files Image Converter?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Upload your images into I Love Files, select your target format (PNG, JPG, WEBP, or ICO), and click the Convert button. Download individual images or a ZIP file instantly.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Can I convert WebP to JPG, WEBP to PNG, or JPG to PNG for free?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes! I Love Files allows unlimited free conversion between popular image formats including WEBP to JPG, WEBP to PNG, JPEG to PNG, PNG to JPG, and PNG to ICO.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Are my uploaded photos safe and private?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes, 100% private and secure. All image conversion happens locally inside your browser memory. Your files are never uploaded to any remote server.'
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
      <ImageConverterClient />
    </>
  );
}