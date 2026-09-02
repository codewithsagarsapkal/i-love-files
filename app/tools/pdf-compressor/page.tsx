import { Metadata } from 'next';
import PdfCompressorClient from './pdfcompressorClient';

export const metadata: Metadata = {
  title: 'Free PDF Compressor Online',
  description: 'Compress PDF online free to 100kb, 200kb, 300kb, 500kb, or 1mb. Extreme PDF compressor tool with 100% secure client-side browser processing and zero server uploads.',
  alternates: {
    canonical: 'https://ilovefiles.in/tools/pdf-compressor',
  },
  openGraph: {
    title: 'Free PDF Compressor Online | iLoveFiles',
    description: 'Compress PDF file size online free to 100KB, 200KB, or 500KB. Fast, extreme PDF compressor working 100% in your browser.',
    url: 'https://ilovefiles.in/tools/pdf-compressor',
    type: 'website',
  },
};

export default function PdfCompressorPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How to compress PDF file size to 200kb or 100kb online free?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Upload your document to our PDF compressor online free, select the Extreme Compression mode, and download your optimized PDF size compressor file under 100kb or 200kb instantly.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is this PDF compressor free and secure to use?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, our pdf file compressor free tool operates entirely client-side inside your web browser. Your private files are never uploaded to any cloud server.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does this compare to Adobe PDF compressor, 11zon pdf compressor, or pi7 pdf compressor?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Unlike Adobe acrobat online pdf compressor, pi7 pdf compressor, or 11zon pdf compressor, our tool offers batch compression, instant ZIP downloads, and strict privacy without requiring signups.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I convert JPG to PDF and compress PDF size at the same time?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, our extreme pdf compressor engine compresses scanned images and JPG to PDF converted files into compact 100 kb pdf compressor or 200 kb pdf compressor documents.',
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
      <PdfCompressorClient />
    </>
  );
}