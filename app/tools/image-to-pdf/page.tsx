import { Metadata } from 'next';
import ImageToPdfClient from './ImageToPdfClient';

export const metadata: Metadata = {
  title: 'Free Image to PDF Converter Online',
  description: 'Convert image to PDF free online. Fast JPG, PNG, WebP to PDF maker and joiner with custom page sizes, zero quality loss, and instant download under 200KB.',
  alternates: {
    canonical: 'https://ilovefiles.in/tools/image-to-pdf',
  },
  openGraph: {
    title: 'Free Image to PDF Converter Online | iLoveFiles',
    description: 'Convert multiple images into a clean PDF document instantly. 100% secure client-side online image to pdf converter.',
    url: 'https://ilovefiles.in/tools/image-to-pdf',
    type: 'website',
  },
};

export default function ImageToPdfPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How can I convert image to PDF for free without any software installation?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'You can use our online image to pdf converter directly in any modern web browser like Chrome, Safari, or Edge. Simply upload your photos, reorder them if needed, and click convert to download your file instantly without installing any app.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is it safe to upload confidential photos and documents here?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, absolutely! Our tool operates entirely client-side using browser-based rendering. Your pictures never get uploaded or stored on any external server, ensuring 100% data confidentiality.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I combine multiple pictures into a single PDF document?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, you can easily select multiple files at once or add images sequentially to merge and combine them into a single multi-page PDF document.',
        },
      },
      {
        '@type': 'Question',
        name: 'How do I compress my image to PDF under 200KB or 1MB?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Our tool processes files efficiently, helping you keep output document sizes compact. For strict portal constraints, you can optimize individual photo resolutions before uploading.',
        },
      },
      {
        '@type': 'Question',
        name: 'What image formats are supported by this converter?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Our platform supports all popular image formats including JPEG, JPG, PNG, and WebP, making it a universal tool for all your document needs.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do I need to create an account or pay a subscription fee?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No registration, login, or subscription is required. The tool is 100% free with unlimited conversions for all users.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I rearrange the order of images before generating the PDF?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! Our intuitive interface allows you to reorder images easily so your pages appear in the exact numerical or visual sequence you prefer.',
        },
      },
      {
        '@type': 'Question',
        name: 'Will my image quality drop when converting to PDF?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'We maintain optimal graphic rendering quality during conversion, ensuring crisp text, sharp lines, and clear photos in your downloaded PDF document.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I use this tool on my mobile phone or tablet?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, our responsive web design works seamlessly across Android smartphones, iPhones, iPads, and desktop computers alike.',
        },
      },
      {
        '@type': 'Question',
        name: 'How can I contact support if I encounter any issue?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'You can reach out to us anytime via our website\'s Contact Us page for assistance, feature requests, or technical feedback.',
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
      <ImageToPdfClient />
    </>
  );
}