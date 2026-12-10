import { Metadata } from 'next';
import WordToPdfConverterClient from './WordToPdfConverterClient';

const TOOL_URL = 'https://ilovefiles.in/tools/word-to-pdf';

export const metadata: Metadata = {
  title: 'Free Word to PDF Converter Online',
  description:
    'Convert Word documents (DOC and DOCX) to PDF for free. Fonts, tables, images and page breaks are kept. No sign-up, no watermark.',
  alternates: {
    canonical: TOOL_URL,
  },
  openGraph: {
    title: 'Free Word to PDF Converter Online - iLoveFiles',
    description: 'Turn DOC and DOCX files into PDFs with the original layout. Free, no sign-up.',
    url: TOOL_URL,
    siteName: 'iLoveFiles',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Word to PDF Converter Online | iLoveFiles',
    description: 'Turn DOC and DOCX files into PDFs with the original layout.',
  },
};

// FAQ structured data must match the FAQ shown on the page (WordToPdfConverterClient.tsx).
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How do I convert a Word document to PDF for free?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Add your .doc or .docx file in the box above, press Convert, and download the PDF when it is ready. It is free and needs no account.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is my document uploaded anywhere?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes, to our own conversion server, because an accurate Word-to-PDF conversion needs LibreOffice, which cannot run in a browser. The file travels over HTTPS and is deleted as soon as the PDF has been sent back. We do not store, read or share it.',
      },
    },
    {
      '@type': 'Question',
      name: 'Will my original document formatting and fonts change?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'In most documents, no. Layout, tables, images and page breaks are kept. If your document uses an unusual custom font that is not installed on our server, a similar font is used instead.',
      },
    },
    {
      '@type': 'Question',
      name: 'Why is the first conversion slow?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The conversion server sleeps when nobody has used it for a while. The first request wakes it up, which can take up to a minute. After that, conversions usually take a few seconds.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does iLoveFiles keep copies of my files?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. The uploaded document and the generated PDF are deleted from the server as soon as the download has been sent.',
      },
    },
  ],
};

export default function WordToPdfPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <WordToPdfConverterClient />
    </>
  );
}
