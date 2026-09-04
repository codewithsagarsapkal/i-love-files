import { Metadata } from 'next';
import WordToPdfConverterClient from './WordToPdfConverterClient';

const TOOL_URL = 'https://ilovefiles.in/tools/word-to-pdf-converter';

// 1. ADVANCED METADATA CONFIGURATION
export const metadata: Metadata = {
  title: 'Free Word to PDF Converter Online - Fast & Secure | ilovefiles',
  description:
    'Convert DOC and DOCX files to high-quality PDF documents online for free. Keep original formatting, tables, and fonts with 100% private browser processing.',
  keywords: [
    'word to pdf',
    'convert docx to pdf',
    'doc to pdf converter',
    'free word to pdf',
    'batch word to pdf',
    'convert word to pdf with watermark',
    'online docx to pdf',
    'ilovefiles',
  ],
  alternates: {
    canonical: TOOL_URL,
  },
  openGraph: {
    title: 'Free Word to PDF Converter Online - Fast & Secure | ilovefiles',
    description:
      'Convert DOC and DOCX files to high-quality PDF documents online for free with exact layout and font styling.',
    url: TOOL_URL,
    siteName: 'ilovefiles',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Free Word to PDF Converter Online | ilovefiles',
    description:
      'Convert DOCX documents to PDF instantly. 100% secure client-side tool with advance layout settings.',
  },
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
};

export default function WordToPdfPage() {
  // 2. SOFTWARE APPLICATION SCHEMA
  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Smart Word to PDF Converter',
    operatingSystem: 'Any (Web Browser)',
    applicationCategory: 'UtilitiesApplication',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      ratingCount: '980',
    },
    description:
      'Free online tool to convert Word documents (DOC, DOCX) to PDF format instantly in your browser while preserving layout, fonts, and tables.',
    url: TOOL_URL,
  };

  // 3. HOW-TO SCHEMA
  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Convert Word Documents to PDF Online',
    description:
      'Step-by-step guide to convert DOCX files into PDF documents with custom margins and watermarks.',
    step: [
      {
        '@type': 'HowToStep',
        name: 'Upload Word Files',
        text: 'Drag and drop or select your DOCX files into the converter dropzone.',
        url: `${TOOL_URL}#upload`,
      },
      {
        '@type': 'HowToStep',
        name: 'Configure Page Settings',
        text: 'Choose page orientation, custom margin size, or add an optional text watermark.',
        url: `${TOOL_URL}#settings`,
      },
      {
        '@type': 'HowToStep',
        name: 'Convert and Download',
        text: 'Click Convert to PDF to generate your file instantly in your browser RAM and download it.',
        url: `${TOOL_URL}#convert`,
      },
    ],
  };

  // 4. FAQ SCHEMA
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Is my document private when converting Word to PDF?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, 100%! All processing happens client-side inside your browser. Your document is never uploaded to any remote server.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I add a custom watermark during Word to PDF conversion?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! You can enter custom watermark text in the Advance Options panel before converting.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I convert multiple DOCX files at once?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, you can upload multiple Word files and batch convert them all with a single click.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <WordToPdfConverterClient />
    </>
  );
}