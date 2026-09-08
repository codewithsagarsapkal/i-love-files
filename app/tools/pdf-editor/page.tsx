import { Metadata } from 'next';
import EditPdfClient from './EditPdfClient';

export const metadata: Metadata = {
  title: 'Free PDF Editor Online',
  description: 'Edit PDF files online for free. Add text, images, shapes, emojis, draw freehand, and adjust positions effortlessly. The best free alternative to Sejda, Canva, and iLovePDF.',
  alternates: {
    canonical: 'https://ilovefiles.in/tools/edit-pdf',
  },
  openGraph: {
    title: 'Free PDF Editor Online - iLoveFiles',
    description: 'Edit PDF text online, add images, draw annotations, and insert shapes directly in your browser with zero registration required.',
    url: 'https://ilovefiles.in/tools/edit-pdf',
    type: 'website',
  },
};

export default function EditPdfPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How to edit PDF file for free online?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Upload your PDF to our online PDF editor, use the toolbar to add text, insert images, draw annotations, or add shapes, and then click Download PDF to save your edited PDF file instantly.',
        },
      },
      {
        '@type': 'Question',
        name: 'How to edit PDF on iPhone or mobile devices?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Simply open https://ilovefiles.in/tools/edit-pdf on your iPhone Safari or mobile browser, upload your PDF document, edit PDF text online, add annotations, and tap download—no app installation needed.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is this free PDF editor safe to use compared to Sejda or Adobe?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! Unlike Sejda edit PDF or Adobe edit PDF tools that upload files to server clouds, our editing PDF tool processes everything client-side inside your browser for 100% data privacy.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I add images, signatures, and emojis to my PDF?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, our online PDF editor lets you drag and position images, add custom emojis, overlay shapes, and draw signatures directly onto your PDF pages.',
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
      <EditPdfClient />
    </>
  );
}