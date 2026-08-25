import Metadata from 'next';
import SplitPdfClient from './SplitPdfClient';

export const metadata = {
  title: 'Split PDF files online Free',
  description: 'Split PDF files online free with iLoveFiles. Extract specific PDF pages, separate PDF file pages into individual documents or ZIP, fast and 100% secure.',
  keywords: [
    'pdf split', 'pdf split online', 'pdf split pages', 'pdf split online free',
    'pdf split and merge', 'pdf split i love pdf', 'pdf split free', 'pdf split pages online',
    'pdf split file', 'i love pdf split', 'ilovepdf pdf split', 'adobe pdf split',
    'pdf splitter', 'pdf splitter free', 'pdf splitter online', 'pdf page split',
    'pdf file split', 'pdf file split online', 'pdf splitter online free', 'pdfs split'
  ],
  alternates: {
    canonical: 'https://ilovefiles.in/tools/pdf-splitter',
  },
  openGraph: {
    title: 'Split PDF files online Free - iLoveFiles',
    description: 'Free online PDF splitter tool. Extract PDF pages, split PDF files instantly without uploading your documents to external servers.',
    url: 'https://ilovefiles.in/tools/pdf-splitter',
    siteName: 'iLoveFiles',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Split PDF files online Free | iLoveFiles',
    description: 'Extract PDF pages online for free. Fast, private, and secure PDF splitter.',
  },
};

export default function SplitPdfPage() {
  // Structured Schema for Google Rich Results
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    'name': 'Free Online PDF Splitter',
    'url': 'https://ilovefiles.in/tools/pdf-splitter',
    'applicationCategory': 'UtilitiesApplication',
    'operatingSystem': 'All',
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'USD',
    },
    'description': 'Split PDF files online free. Extract selected pages or split entire PDF into separate PDF documents quickly and securely.',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SplitPdfClient />
    </>
  );
}