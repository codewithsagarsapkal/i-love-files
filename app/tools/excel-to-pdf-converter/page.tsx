import { Metadata } from 'next';
import ExcelToPdfClient from './excelToPdfClient';

const TOOL_URL = 'https://ilovefiles.in/tools/excel-to-pdf-converter';

export const metadata: Metadata = {
  title: 'Free Excel to PDF Converter Online',
  description:
    'Convert XLSX, XLS and CSV spreadsheets to PDF for free. Cell colours, borders and merged cells are kept. No sign-up, no watermark.',
  alternates: {
    canonical: TOOL_URL,
  },
  openGraph: {
    title: 'Free Excel to PDF Converter Online - iLoveFiles',
    description: 'Convert XLSX, XLS and CSV spreadsheets to PDF with the original formatting. Free, no sign-up.',
    url: TOOL_URL,
    siteName: 'iLoveFiles',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Excel to PDF Converter Online | iLoveFiles',
    description: 'Convert XLSX, XLS and CSV spreadsheets to PDF with the original formatting.',
  },
};

// FAQ structured data must match the FAQ shown on the page (excelToPdfClient.tsx).
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Is my spreadsheet uploaded anywhere?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes, to our own conversion server, because a faithful Excel-to-PDF conversion needs LibreOffice, which cannot run inside a browser. The file travels over HTTPS and is deleted as soon as the PDF has been sent back to you. We do not store, read or share it.',
      },
    },
    {
      '@type': 'Question',
      name: 'Why does my wide sheet appear smaller in the PDF?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Each sheet is fitted onto a single page so no columns are cut off. For very wide sheets this makes the text smaller. If you need it larger, set a print area or split the sheet in Excel before converting.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I convert a CSV file?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. CSV files have no formatting, so the PDF will be a plain table.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is it free?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. There is no account, no watermark and no daily limit.',
      },
    },
  ],
};

export default function ExcelToPdfPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <ExcelToPdfClient />
    </>
  );
}
