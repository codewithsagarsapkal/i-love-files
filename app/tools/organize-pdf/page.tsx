import { Metadata } from 'next';
import OrganizePdfClient from './OrganizePdfClient';

export const metadata: Metadata = {
  title: 'Organize PDF Files Online Free - Reorder PDF Pages',
  description: 'Organize PDF pages online for free. Reorder, remove, combine, and re-organize PDF files easily with our secure client-side PDF page organizer.',
  alternates: {
    canonical: 'https://ilovefiles.in/tools/organize-pdf',
  },
  openGraph: {
    title: 'Organize PDF Files Online Free - Reorder PDF Pages',
    description: 'Organize PDF pages online for free. Easily re-organize PDF pages, combine documents, and delete unwanted pages with zero server uploads.',
    url: 'https://ilovefiles.in/tools/organize-pdf',
    type: 'website',
  },
};

export default function OrganizePdfPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How can I organize PDF pages online for free?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Upload your PDF file to our free organizer PDF online tool, drag and drop the page thumbnails to re-organize PDF pages into your preferred order, and click Save Organized PDF.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I combine and organize PDF files in one place?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! You can merge and organize PDF files by sorting, reordering, or removing specific pages to build a clean single PDF file.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does this compare to iLovePDF organize pdf or Smallpdf organize pdf?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Unlike alternative services such as iLovePDF organize, Adobe organize PDF, PDF24 organize PDF, 11zon, or Sejda organize PDF that require server processing, our client-side tool organizes your PDF files directly in your browser for total privacy.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is it safe to re organize PDF pages using this tool?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: '100% safe. Your files remain locally on your device during the entire process without being uploaded to remote cloud servers.',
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
      <OrganizePdfClient />
    </>
  );
}