import { Metadata } from 'next';
import PdfMergerClient from './PdfMergerClient';

export const metadata: Metadata = {
  title: 'Merge PDF Files Online Free',
  description: 'Combine multiple PDF files into one document online for free. 100% secure client-side PDF merger with zero server uploads and instant processing.',
  alternates: {
    canonical: 'https://ilovefiles.in/tools/pdf-merger',
  },
  openGraph: {
    title: 'Merge PDF Files Online Free - ILoveFiles',
    description: 'Combine multiple PDF files into one document online for free. 100% secure client-side merging.',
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
        name: 'Is PDF Merge online free to use?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, our PDF merger is completely free. You can combine multiple PDF files into one without paying subscription fees or creating an account.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I merge JPG images and photos with PDF documents?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Absolutely! Our tool allows you to perform JPG to PDF merge, PNG to PDF merge, and photos to PDF merge all in one seamless workflow.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does this compare to iLovePDF merge or Adobe PDFMerge?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Unlike traditional online converters, our engine works client-side in your browser for maximum speed and data confidentiality.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is there a limit to how many PDF files I can merge into one?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'You can upload and merge multiple PDF documents into a single file easily.',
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