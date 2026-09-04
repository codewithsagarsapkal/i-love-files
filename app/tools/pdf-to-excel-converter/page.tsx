import { Metadata } from 'next';
import PDFtoEXCELConverterClient from './PDFtoEXCELConverterClient';

// 1. DYNAMIC & RICH SEO METADATA
export const metadata: Metadata = {
  title: 'Free PDF to Excel Converter Online - Extract Tables to XLSX | ilovefiles',
  description:
    'Convert PDF files to editable Excel spreadsheets (.xlsx, .csv) for free. Extract tabular data directly in your browser with 100% privacy and no file size limits.',
  keywords: [
    'PDF to Excel',
    'PDF to XLSX converter',
    'Convert PDF to CSV',
    'Extract tables from PDF',
    'Free online PDF converter',
    'Private PDF to Excel',
    'ilovefiles pdf tools',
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
    canonical: 'https://ilovefiles.com/tools/pdf-to-excel-converter',
  },
  openGraph: {
    title: 'Free PDF to Excel Converter Online | ilovefiles',
    description:
      'Instantly extract tables from PDF to editable Microsoft Excel (.xlsx) spreadsheets without registration or server uploads.',
    url: 'https://ilovefiles.com/tools/pdf-to-excel-converter',
    siteName: 'ilovefiles',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free PDF to Excel Converter Online | ilovefiles',
    description:
      'Extract PDF tables to Excel (.xlsx) fast, securely, and 100% free inside your browser.',
  },
};

// 2. SCHEMA.ORG STRUCTURED DATA FOR GOOGLE RICH RESULTS
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'ilovefiles PDF to Excel Converter',
  url: 'https://ilovefiles.com/tools/pdf-to-excel-converter',
  description:
    'Free online web tool to convert PDF documents into editable Microsoft Excel spreadsheets (.xlsx and .csv) with client-side privacy.',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'All',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
  featureList: [
    'Client-side local browser processing',
    'Batch PDF conversion',
    'Automatic table structure detection',
    'Export to .XLSX and .CSV',
    'No file upload limits',
  ],
};

export default function PDFToExcelPage() {
  return (
    <>
      {/* Inject Structured Data (JSON-LD) for Search Engine Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      {/* Client Component */}
      <PDFtoEXCELConverterClient />
    </>
  );
}