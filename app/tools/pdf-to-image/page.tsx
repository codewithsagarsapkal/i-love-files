import { Metadata } from 'next';
import PdfToImageClient from './PdfToImageClient';

export const metadata: Metadata = {
  title: 'Free PDF to Image Converter Online',
  description: 'Convert PDF to image online free in high quality. Extract PDF pages to JPG or PNG instantly in your browser with zero server uploads and 100% data privacy.',
  alternates: {
    canonical: 'https://ilovefiles.in/tools/pdf-to-image',
  },
  openGraph: {
    title: 'Free PDF to Image Converter Online - iLoveFiles',
    description: 'Extract PDF pages to high-quality JPG or PNG images online for free. Secure, fast, and no software required.',
    url: 'https://ilovefiles.in/tools/pdf-to-image',
    type: 'website',
  },
};

export default function PdfToImagePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How to convert PDF to image online free?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Upload your PDF document in our free converter, select your preferred format (JPG or PNG) and image quality, then click Convert PDF to Images to download individual pages or a full ZIP file.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I extract high quality images from a scanned PDF?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! Our high quality PDF to image renderer lets you select up to 3x (Ultra HD) resolution to ensure clear text and sharp image extraction even for PDF scan to image tasks.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does this compare to iLovePDF pdf to image, 11zon, or pi7 pdf to image?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Unlike iLovePDF, 11zon, or pi7 PDF to image tools that upload your files to server clouds, our engine works completely client-side inside your browser for maximum privacy and instant speed.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is it safe to change PDF to image on I Love Files?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '100% safe. Your PDF files stay on your local device and are never stored or uploaded to any external server.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PdfToImageClient />
    </>
  );
}