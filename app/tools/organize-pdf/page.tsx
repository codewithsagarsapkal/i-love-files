import { Metadata } from 'next';
import OrganizePdfClient from './OrganizePdfClient';

export const metadata: Metadata = {
  title: 'Free PDF Organizer Online',
  description:
    'Organize PDF pages online for free. Reorder, remove, rotate, and re-arrange PDF pages easily with our 100% secure client-side PDF organizer on iLoveFiles.',
  keywords: [
    'organize pdf online',
    'reorder pdf pages',
    'delete pdf pages',
    'rearrange pdf pages',
    'pdf page organizer',
    'free pdf organizer',
    'rotate pdf pages',
    'ilovefiles organize pdf',
  ],
  authors: [{ name: 'iLoveFiles' }],
  alternates: {
    canonical: 'https://ilovefiles.in/tools/organize-pdf',
  },
  openGraph: {
    title: 'Free PDF Organizer Online - iLoveFiles',
    description:
      'Organize PDF pages online for free. Easily re-organize PDF pages, combine documents, and delete unwanted pages with zero server uploads.',
    url: 'https://ilovefiles.in/tools/organize-pdf',
    siteName: 'iLoveFiles',
    type: 'website',
    images: [
      {
        url: 'https://ilovefiles.in/og-organize-pdf.png',
        width: 1200,
        height: 630,
        alt: 'iLoveFiles Online PDF Organizer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Organize PDF Files Online Free - Reorder PDF Pages | iLoveFiles',
    description:
      'Organize PDF pages online for free with client-side browser privacy. No limits, no sign-up needed.',
    images: ['https://ilovefiles.in/og-organize-pdf.png'],
  },
};

export default function OrganizePdfPage() {
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Organize PDF Online - iLoveFiles',
      url: 'https://ilovefiles.in/tools/organize-pdf',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript. Requires HTML5 canvas support.',
      description:
        'Free online tool to reorder, delete, rotate, and organize PDF pages visually with zero file uploads.',
      offers: {
        '@type': 'Offer',
        price: '0',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        // Original 4 FAQs
        {
          '@type': 'Question',
          name: 'How can I organize PDF pages online for free?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Upload your PDF file to our tool, drag and drop the page thumbnails to rearrange them into your ideal order, delete any unwanted pages, and click Save Organized PDF to download your file.',
          },
        },
        {
          '@type': 'Question',
          name: 'Are my PDF files safe and private?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes, 100%! All processing happens locally in your browser memory using client-side JavaScript APIs. Your documents are never uploaded or stored on remote cloud servers.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I remove individual pages from my PDF?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes! Hover over any page thumbnail in the grid view and click the trash/delete icon to remove unnecessary pages before saving your final document.',
          },
        },
        {
          '@type': 'Question',
          name: 'Is there any limit on how many pages or PDFs I can organize?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No! This tool is 100% free with unlimited usage. There are no daily limits, paywalls, watermarks, or account registration requirements.',
          },
        },
        // 6 New FAQs Added
        {
          '@type': 'Question',
          name: 'Can I rotate individual pages while organizing my PDF?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes! You can rotate specific pages 90°, 180°, or 270° clockwise or counter-clockwise directly on the page thumbnail before saving your document.',
          },
        },
        {
          '@type': 'Question',
          name: 'Does organizing PDF pages reduce document text quality?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. The pages are rearranged visually without re-compressing embedded vector fonts or images, preserving original document sharpness and clarity.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I organize password-protected or encrypted PDF files?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'If your PDF file requires an open password, you will need to unlock it prior to uploading so the browser engine can generate page thumbnails for reordering.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does client-side PDF organizing work on iLoveFiles?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Your browser utilizes WebAssembly and JavaScript libraries to process PDF structures locally in system RAM without transmitting data across external network servers.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I merge and organize pages from multiple PDFs simultaneously?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes! You can select and upload multiple PDF documents at once, combine their pages into a unified visual grid, and arrange them in any order.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I organize PDF documents on mobile devices?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes, iLoveFiles PDF Organizer features a touch-optimized responsive interface, allowing seamless drag-and-drop page reordering on iOS, Android, and tablets.',
          },
        },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <OrganizePdfClient />
    </>
  );
}