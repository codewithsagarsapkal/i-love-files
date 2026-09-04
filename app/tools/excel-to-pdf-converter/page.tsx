import { Metadata } from 'next';
import ExcelToPdfClient from './excelToPdfClient';

const TOOL_URL = 'https://ilovefiles.in/tools/excel-to-pdf-converter';

// 1. ADVANCED METADATA CONFIGURATION
export const metadata: Metadata = {
  title: 'Free Excel to PDF Converter Online - Fast & Secure',
  description: 'Convert XLS, XLSX, and CSV spreadsheets to high-quality PDF documents online for free. Keep original sheet colors and formatting with 100% private browser processing.',
  keywords: [
    'excel to pdf',
    'convert xlsx to pdf',
    'spreadsheet to pdf converter',
    'free excel to pdf',
    'excel to pdf with color',
    'convert xls to pdf online',
    'batch excel to pdf',
    'csv to pdf converter',
    'ilovefiles'
  ],
  alternates: {
    canonical: TOOL_URL,
  },
  openGraph: {
    title: 'Free Excel to PDF Converter Online - Fast & Secure | ilovefiles',
    description: 'Convert XLS, XLSX, and CSV spreadsheets to high-quality PDF documents online for free with exact sheet colors.',
    url: TOOL_URL,
    siteName: 'ilovefiles',
    type: 'website',

  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Excel to PDF Converter Online | ilovefiles',
    description: 'Convert XLS, XLSX & CSV spreadsheets to PDF with original colors. 100% secure client-side tool.',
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

export default function ExcelToPdfPage() {
  // 2. SOFTWARE APPLICATION SCHEMA
  const softwareSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Smart Excel to PDF Converter',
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
    description: 'Online free tool to convert Excel spreadsheets (XLS, XLSX, CSV) to PDF documents instantly in your browser with original table cell colors and styling preserved.',
    url: TOOL_URL,
  };

  // 3. HOW-TO SCHEMA FOR GOOGLE RICH RESULTS
  const howToSchema = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Convert Excel Spreadsheets to PDF Online',
    description: 'Quick steps to convert XLS, XLSX, or CSV workbooks to PDF documents with exact colors.',
    step: [
      {
        '@type': 'HowToStep',
        name: 'Upload Excel Files',
        text: 'Click on Select or Drag & Drop your XLS, XLSX, or CSV files into the converter dropzone.',
        url: `${TOOL_URL}#upload`,
      },
      {
        '@type': 'HowToStep',
        name: 'Customize Layout & Sheet Settings',
        text: 'Select page orientation (Landscape/Portrait), page size (A4/Letter), and individual sheet options if required.',
        url: `${TOOL_URL}#settings`,
      },
      {
        '@type': 'HowToStep',
        name: 'Convert and Download',
        text: 'Click the Convert to PDF button near Add More Files to generate your PDF and download it instantly or as a ZIP package.',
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
        name: 'How to convert Excel spreadsheets to PDF with exact colors and formatting?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Upload your XLS, XLSX, or CSV spreadsheets into ILoveFiles Excel to PDF Converter. The renderer automatically extracts original sheet header colors, cell background fills, and font styling directly into your PDF document.',
        },
      },
      {
        '@type': 'Question',
        name: 'Are my confidential financial Excel files safe?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, 100%! All conversions are executed locally inside your browser RAM. Your files are never uploaded or stored on any server.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I convert multiple workbook sheets into a single PDF document?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! You can choose to convert all workbook sheets into a single multi-page PDF document or select specific individual sheets from the dropdown.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is there any limit on how many Excel files I can convert?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No! This tool is completely free with no usage caps, watermarks, or registration requirements.',
        },
      },
    ],
  };

  return (
    <>
      {/* Inject Structured Data Scripts */}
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

      {/* Render Client Component */}
      <ExcelToPdfClient />
    </>
  );
}