import { Metadata } from 'next';
import WordToPdfConverterClient from './WordToPdfConverterClient';

const TOOL_URL = 'https://ilovefiles.in/tools/word-to-pdf';

// 1. ADVANCED METADATA CONFIGURATION
export const metadata: Metadata = {
  title: 'Free Word to PDF Converter Online',
  description:
    'Convert Word documents (DOC and DOCX) to high-quality PDF files online for free. Preserves layout, formatting, fonts, and tables with 100% client-side private browser processing.',
  keywords: [
    'word to pdf',
    'convert docx to pdf',
    'doc to pdf converter online',
    'free word to pdf converter',
    'batch word to pdf',
    'bulk docx to pdf',
    'convert word to pdf without software',
    'private word to pdf',
    'ilovefiles',
  ],
  alternates: {
    canonical: TOOL_URL,
  },
  openGraph: {
    title: 'Free Word to PDF Converter Online - Convert DOC & DOCX | ilovefiles',
    description:
      'Turn DOC and DOCX files into high-quality PDFs seamlessly. 100% client-side conversion keeping your formatting, tables, and text intact.',
    url: TOOL_URL,
    siteName: 'ilovefiles',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Free Word to PDF Converter Online | ilovefiles',
    description:
      'Convert DOCX documents to PDF instantly in browser memory. 100% secure, zero server uploads, and unlimited conversions.',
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
      ratingCount: '1250',
    },
    description:
      'Free online utility tool to convert Word documents (DOC, DOCX) to PDF format instantly in your browser while preserving layout, fonts, margins, and tables.',
    url: TOOL_URL,
  };

  // 3. HOW-TO SCHEMA
  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Convert Word Documents to PDF Online',
    description:
      'Step-by-step guide to convert DOC and DOCX files into clean, printable PDF documents directly in your browser.',
    step: [
      {
        '@type': 'HowToStep',
        name: 'Upload Your Word File',
        text: 'Drag and drop your .doc or .docx files into the converter dropzone or click browse to choose documents from your device.',
        url: `${TOOL_URL}#upload`,
      },
      {
        '@type': 'HowToStep',
        name: 'Automatic Instant Render',
        text: 'Our secure browser engine instantly compiles document formatting, margins, fonts, and images into a structured PDF layout.',
        url: `${TOOL_URL}#process`,
      },
      {
        '@type': 'HowToStep',
        name: 'Download Final PDF',
        text: 'Preview your converted file and click download to save your high-resolution PDF document instantly.',
        url: `${TOOL_URL}#download`,
      },
    ],
  };

  // 4. FULL 10-ITEM FAQ SCHEMA
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How do I convert a Word document to PDF for free?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Simply upload your .doc or .docx file into the conversion zone on ILoveFiles, wait a second for client-side processing, and download your clean PDF file immediately without paying anything.',
        },
      },
      {
        '@type': 'Question',
        name: 'Are my confidential files secure during conversion?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, absolutely! Unlike cloud-dependent converters that store your files on external web servers, our tool processes everything securely inside your local browser memory so your personal data never leaves your device.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do I need to install software or register an account?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No installation or account sign-up is required. ILoveFiles runs directly inside modern web browsers across Windows, Mac, Linux, Android, and iOS devices.',
        },
      },
      {
        '@type': 'Question',
        name: 'Will my original document formatting and fonts change?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Our advanced rendering engine is designed to maintain high text fidelity, preserving original paragraph alignments, bullet lists, bold weights, and header hierarchies as closely as possible.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I convert multiple Word documents in bulk?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, you can select and upload multiple Word files simultaneously to batch-convert them into ready-to-download PDF archives.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is there any restriction on daily file conversions?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'There are no restrictions, paywalls, or daily caps. You can convert unlimited Word files to PDF completely free of charge.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the difference between DOC and DOCX file compatibility?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Both legacy .doc and modern XML-based .docx formats are fully supported by our converter tool for seamless multi-version compatibility.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I use this tool on mobile phones and tablets?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! ILoveFiles is fully responsive, allowing you to convert documents directly from Safari or Chrome on iPhones, iPads, and Android smartphones.',
        },
      },
      {
        '@type': 'Question',
        name: 'What should I do if my large Word file takes time to process?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Heavy documents containing numerous high-resolution images might take an extra couple of seconds depending on your device\'s RAM and processing speed. Ensure stable browser memory during conversion.',
        },
      },
      {
        '@type': 'Question',
        name: 'Does ilovefiles retain copies of my converted PDFs?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. Since conversion occurs locally within your browser session, we do not store, log, or archive any user documents on our platform.',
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