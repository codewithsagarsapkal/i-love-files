import { Metadata } from 'next';
import EditPdfClient from './EditPdfClient';

const SITE_URL = 'https://ilovefiles.in';
const PAGE_PATH = '/tools/pdf-editor'; // Match your actual folder path or /tools/edit-pdf
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;

export const metadata: Metadata = {
  title: 'Free PDF Editor Online',
  description:
    'Edit PDF files online for free. Add text, images, shapes, emojis, draw freehand, and adjust positions effortlessly. The best privacy-focused alternative to Sejda, Canva, and iLovePDF.',
  keywords: [
    'free pdf editor',
    'edit pdf online',
    'online pdf tool',
    'add text to pdf',
    'annotate pdf',
    'ilovefiles pdf editor',
    'edit pdf without registration',
  ],
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'Free PDF Editor Online - iLoveFiles',
    description:
      'Edit PDF text online, add images, draw annotations, and insert shapes directly in your browser with zero registration required.',
    url: PAGE_URL,
    siteName: 'iLoveFiles',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free PDF Editor Online - iLoveFiles',
    description:
      'Edit PDF text online, add images, draw annotations, and insert shapes directly in your browser with zero registration required.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function EditPdfPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${PAGE_URL}#webapp`,
        name: 'iLoveFiles Free PDF Editor',
        url: PAGE_URL,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript. Requires HTML5.',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        description:
          'Edit PDF files online for free directly inside your web browser with complete client-side data privacy.',
      },
      {
        '@type': 'FAQPage',
        '@id': `${PAGE_URL}#faq`,
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How to edit a PDF file for free online?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Upload your PDF to our online PDF editor, use the toolbar to add text, insert images, draw annotations, or add shapes, and then click Download PDF to save your edited PDF file instantly.',
            },
          },
          {
            '@type': 'Question',
            name: 'How to edit a PDF on iPhone or mobile devices?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Simply open ${PAGE_URL} on your iPhone Safari or mobile browser, upload your PDF document, edit text online, add annotations, and tap download—no app installation needed.`,
            },
          },
          {
            '@type': 'Question',
            name: 'Is this free PDF editor safe to use compared to Sejda or Adobe?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes! Unlike Sejda or Adobe edit PDF tools that upload files to server clouds, our editing tool processes everything client-side inside your browser for 100% data privacy.',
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
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <EditPdfClient/>
    </>
  );
}