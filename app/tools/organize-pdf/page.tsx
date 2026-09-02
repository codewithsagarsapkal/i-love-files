import { Metadata } from 'next';
import OrganizePdfClient from './OrganizePdfClient';

export const metadata: Metadata = {
  title: 'Organize PDF Files Online Free',
  description: 'Organize PDF pages online for free. Reorder, remove, and re-arrange PDF pages easily with our 100% secure client-side PDF page organizer.',
  alternates: {
    canonical: 'https://ilovefiles.in/tools/organize-pdf',
  },
  openGraph: {
    title: 'Organize PDF Files Online Free - Reorder PDF Pages | iLoveFiles',
    description: 'Organize PDF pages online for free. Easily re-organize PDF pages, combine documents, and delete unwanted pages with zero server uploads.',
    url: 'https://ilovefiles.in/tools/organize-pdf',
    siteName: 'ILoveFiles',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Organize PDF Files Online Free - Reorder PDF Pages | iLoveFiles',
    description: 'Organize PDF pages online for free with client-side browser privacy. No limits, no sign-up needed.',
  },
};

export default function OrganizePdfPage() {
  // WebApplication & FAQ Structured Data
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Organize PDF Online - ILoveFiles',
      url: 'https://ilovefiles.in/tools/organize-pdf',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript. Requires HTML5.',
      description: 'Free online tool to reorder, delete, and organize PDF pages visually with zero file uploads.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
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