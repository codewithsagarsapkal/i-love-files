import { Metadata } from 'next';
import PdfMergerClient from './PdfMergerClient';

export const metadata: Metadata = {
  title: 'Merge PDF Files Online Free',
  description: 'Combine multiple PDF files into one document online for free without limits or sign-up. 100% secure client-side PDF merger with zero server uploads.',
  alternates: {
    canonical: 'https://ilovefiles.in/tools/pdf-merger',
  },
  openGraph: {
    title: 'Merge PDF Files Online Free | iLoveFiles',
    description: 'Combine multiple PDF files into one document online for free. 100% secure client-side merging with zero limits.',
    url: 'https://ilovefiles.in/tools/pdf-merger',
    type: 'website',
  },
};

export default function PdfMergerPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Is PDF Merge online completely free to use?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, our PDF merger is completely free. You can combine multiple PDF files into one without paying subscription fees or creating an account.',
        },
      },
      {
        '@type': 'Question',
        name: 'Are my PDF files safe?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Your files are 100% safe. Processing happens directly on your device inside your web browser using JavaScript, so your files are never uploaded to any external server.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does this compare to iLovePDF merge or Adobe PDFMerge?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Unlike traditional online converters that upload your files to cloud servers, our engine works client-side in your browser for maximum speed and complete data privacy.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is there a limit to how many PDF files I can merge into one?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No, you can upload and merge multiple PDF documents into a single file completely free without daily limits.',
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
      <PdfMergerClient />
    </>
  );
}