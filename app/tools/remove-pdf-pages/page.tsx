import { Metadata } from 'next';
import RemovePdfPagesClient from './RemovePdfPagesClient';

export const metadata: Metadata = {
  title: 'Free PDF Pages Remover Online',
  description: 'Easily remove pdf pages online free. Delete blank, extra, duplicate, or unwanted pdf pages from your PDF file on Mac, iPhone, and Windows securely.',
  alternates: {
    canonical: 'https://ilovefiles.in/tools/remove-pdf-pages',
  },
  openGraph: {
    title: 'Free PDF Pages Remover Online - ILoveFiles',
    description: 'Delete extra or unwanted pages from PDF files online for free. 100% secure client-side processing with zero file uploads.',
    url: 'https://ilovefiles.in/tools/remove-pdf-pages',
    type: 'website',
  },
};

export default function RemovePdfPagesPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How to remove pdf pages from pdf file online?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Upload your document to our free tool, click on the specific thumbnails or type page numbers to remove unwanted pdf pages, and click Delete Selected Pages to download your updated file.',
        },
      },
      {
        '@type': 'Question',
        name: 'How to remove pdf pages on Mac and iPhone?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'While you can use Preview on Mac, our online tool lets you remove pdf pages mac and remove pdf pages iphone directly in any mobile or desktop browser without installing software.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I remove and add pdf pages online free?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! You can remove extra pdf pages or remove blank pdf pages first, and then use our combine and remove pdf pages features to merge new pages into your document.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is it safe to remove some pdf pages using this tool?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '100% safe. All operations run client-side in your browser, meaning your private documents are never uploaded to external servers.',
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
      <RemovePdfPagesClient />
    </>
  );
}