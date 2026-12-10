import { Metadata } from 'next';
import HEICtoJPGConverterClient from './HEICtoJPGConverterClient';

export const metadata: Metadata = {
  title: 'Free HEIC to JPG / PNG Converter Online - Fast & Private | ILoveFiles',
  description:
    'Convert iPhone HEIC/HEIF photos to JPG or PNG images instantly in your browser. 100% free, batch conversion, no quality loss, and complete privacy guaranteed.',
  keywords: [
    'HEIC to JPG',
    'HEIC to PNG',
    'convert HEIC online',
    'iPhone photo converter',
    'HEIF converter free',
    'batch HEIC converter',
  ],
  alternates: {
    canonical: 'https://ilovefiles.in/tools/heic-to-jpg',
  },
  openGraph: {
    title: 'Free HEIC to JPG / PNG Converter Online | ILoveFiles',
    description:
      'Convert iPhone HEIC photos to high-quality JPG or PNG images in seconds. No file limits, 100% browser-side privacy.',
    url: 'https://ilovefiles.in/tools/heic-to-jpg',
    siteName: 'ILoveFiles',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free HEIC to JPG / PNG Converter Online | ILoveFiles',
    description:
      'Convert iPhone HEIC photos to high-quality JPG or PNG images in seconds. No file limits, 100% browser-side privacy.',
  },
};

export default function HEICtoJPGPage() {
  // FAQ JSON-LD Schema for rich Google search snippets
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Is this HEIC to JPG converter completely free?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! Our HEIC converter is 100% free with unlimited access, no daily limits, and no hidden subscriptions.',
        },
      },
      {
        '@type': 'Question',
        name: 'Are my uploaded HEIC photos safe and private?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Absolute privacy guaranteed. All conversions are performed locally in your web browser. Your photos are never uploaded or stored on any server.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I convert multiple HEIC files at once?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! You can drag and drop multiple HEIC or HEIF files, convert them in batch, and download all converted JPG/PNG images individually or as a single ZIP file.',
        },
      },
      {
        '@type': 'Question',
        name: 'Will converting HEIC to JPG lower image quality?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. You can adjust the quality slider up to 100% to preserve maximum visual detail during conversion.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <HEICtoJPGConverterClient />
    </>
  );
}