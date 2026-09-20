import { Metadata } from 'next';
import RemovePdfPagesClient from './RemovePdfPagesClient';

export const metadata: Metadata = {
  title: 'Free PDF Pages Remover Online',
  description:
    'Remove unwanted, blank, extra, or duplicate pages from your PDF files online for free. 100% secure client-side browser processing on iLoveFiles with zero file uploads or limits.',
  keywords: [
    'remove pdf pages',
    'delete pdf pages online',
    'remove blank pages from pdf',
    'pdf page remover free',
    'remove pages from pdf mac',
    'delete specific pages from pdf',
    'ilovefiles pdf page remover',
  ],
  authors: [{ name: 'iLoveFiles' }],
  alternates: {
    canonical: 'https://ilovefiles.in/tools/remove-pdf-pages',
  },
  openGraph: {
    title: 'Free PDF Pages Remover Online - iLoveFiles',
    description:
      'Delete extra or unwanted pages from PDF files online for free. 100% secure client-side processing with zero file uploads.',
    url: 'https://ilovefiles.in/tools/remove-pdf-pages',
    siteName: 'iLoveFiles',
    type: 'website',
    images: [
      {
        url: 'https://ilovefiles.in/og-remove-pdf-pages.png',
        width: 1200,
        height: 630,
        alt: 'iLoveFiles PDF Pages Remover Tool',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Remove PDF Pages Online | iLoveFiles',
    description:
      'Easily delete unwanted or blank pages from your PDF documents directly in your web browser.',
    images: ['https://ilovefiles.in/og-remove-pdf-pages.png'],
  },
};

export default function RemovePdfPagesPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'PDF Pages Remover',
        url: 'https://ilovefiles.in/tools/remove-pdf-pages',
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript and modern web browser support',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          // Original FAQs
          {
            '@type': 'Question',
            name: 'How to remove pdf pages from pdf file online?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Upload your document to our free tool on iLoveFiles, click on the specific page thumbnails or enter page numbers to remove unwanted pdf pages, and click Delete Selected Pages to download your updated file.',
            },
          },
          {
            '@type': 'Question',
            name: 'How to remove pdf pages on Mac and iPhone?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'While you can use Preview on Mac, our online tool lets you remove pdf pages on Mac and iPhone directly in any mobile or desktop browser without installing third-party software.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can I remove and add pdf pages online free?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes! You can remove extra pdf pages or remove blank pdf pages first, and then use our merge and PDF editing tools to combine new pages into your document.',
            },
          },
          {
            '@type': 'Question',
            name: 'Is it safe to remove some pdf pages using this tool?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: '100% safe. All operations run client-side inside your browser, meaning your private documents are never uploaded to external servers or cloud databases.',
            },
          },
          // 6 New FAQs Added Below
          {
            '@type': 'Question',
            name: 'Can I select multiple specific page ranges to delete at once?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes, you can click individual page thumbnails or enter comma-separated page ranges (e.g., 1-3, 5, 8-10) to select and delete multiple pages simultaneously.',
            },
          },
          {
            '@type': 'Question',
            name: 'Does removing pages reduce the overall PDF file size?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes, deleting unnecessary, duplicate, or blank pages extracts only the pages you want, effectively reducing the overall PDF file size.',
            },
          },
          {
            '@type': 'Question',
            name: 'How do I identify and remove blank pages automatically?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Our tool generates clear visual thumbnail previews of every page in your document, allowing you to easily spot blank or extra pages and select them for deletion.',
            },
          },
          {
            '@type': 'Question',
            name: 'Will removing pages alter the formatting of the remaining pages?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No, deleting selected pages only removes those specific page objects. The original layout, fonts, images, and vector elements of the remaining pages stay 100% intact.',
            },
          },
          {
            '@type': 'Question',
            name: 'Is there a limit on file size or maximum pages allowed?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'iLoveFiles allows you to process large PDF documents with zero page limits, watermarks, or account registration requirements.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can I undo my selection if I accidentally select the wrong page?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes! You can uncheck any selected page thumbnail or click the reset button to restore your selection before performing the final page removal.',
            },
          },
        ],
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