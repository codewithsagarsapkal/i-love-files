import { Metadata } from 'next';
import PagesToPdfConverterClient from './pagestopdfConverterClient';

export const metadata: Metadata = {
  title: 'Pages to PDF Converter - Convert Apple .pages to PDF Online | ILoveFiles',
  description: 'Convert Apple Pages (.pages) documents to PDF instantly for free. 100% secure client-side browser conversion with no file uploads or limits.',
  keywords: [
    'pages to pdf',
    'convert pages to pdf',
    'apple pages to pdf converter',
    'online pages file to pdf',
    'free pages to pdf online',
    'mac pages to pdf'
  ],
  alternates: {
    canonical: 'https://ilovefiles.in/tools/pages-to-pdf',
  },
  openGraph: {
    title: 'Pages to PDF Converter - Free & Instant | ILoveFiles',
    description: 'Convert Apple Pages documents to PDF directly in your browser. Fast, free, and completely private.',
    url: 'https://ilovefiles.in/tools/pages-to-pdf',
    siteName: 'ILoveFiles',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Convert Apple Pages to PDF Online',
    description: 'Instant client-side conversion for Apple Pages files to PDF.',
  },
};

export default function PagesToPdfPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Pages to PDF Converter',
    url: 'https://ilovefiles.in/tools/pages-to-pdf',
    description: 'Convert Apple Pages (.pages) documents to PDF format online for free without uploading files to any server.',
    applicationCategory: 'UtilityApplication',
    operatingSystem: 'All',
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
      <PagesToPdfConverterClient />
    </>
  );
}