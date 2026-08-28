import { Metadata } from 'next';
import WordToPdfConverterClient from './WordToPdfConverterClient';

export const metadata: Metadata = {
  title: 'Convert Word to PDF Online Free - I Love Files',
  description: 'Convert Word to PDF online free with zero quality loss. Instantly turn your DOCX, DOC, MS Word file, and scanned Word documents into high-quality PDF files.',
  alternates: {
    canonical: 'https://ilovefiles.in/tools/word-to-pdf',
  },
  openGraph: {
    title: 'Convert Word to PDF Online Free - I Love Files',
    description: 'Fast, secure & free Word to PDF converter online. Convert DOCX to PDF with original formatting preserved.',
    url: 'https://ilovefiles.in/tools/word-to-pdf',
    type: 'website',
  },
};

export default function WordToPdfPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How to convert Word to PDF online free?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'To convert Word to PDF free, upload your Word doc or DOCX file to our Word to PDF converter online, click convert, and download your ready PDF file instantly.',
        },
      },
      {
        '@type': 'Question',
        name: 'How to save Word to PDF without losing formatting?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Our online Word file to PDF converter preserves exact fonts, layouts, images, and page margins from your original MS Word document when converting to PDF.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I convert a scanned Word document with OCR?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! Our scanned Word to PDF OCR engine extracts text and images from scanned Word files and creates searchable PDF documents effortlessly.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is it safe to use this Word document convert to PDF tool?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '100% safe. Your Word files are processed securely in your browser session and are automatically removed after conversion for complete privacy.',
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
      <WordToPdfConverterClient />
    </>
  );
}