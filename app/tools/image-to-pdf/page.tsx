import { Metadata } from 'next';
import ImageToPdfClient from './ImageToPdfClient';

export const metadata: Metadata = {
  title: 'Image to PDF Converter Online Free',
  description: 'Convert image to PDF free online. Fast JPG, PNG, WebP to PDF maker and joiner with custom page sizes, zero quality loss, and instant download under 200KB.',
  alternates: {
    canonical: 'https://ilovefiles.in/tools/image-to-pdf',
  },
  openGraph: {
    title: 'Image to PDF Converter Online Free - ILoveFiles',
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
        name: 'Is this online image to pdf converter free to use?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, our image to pdf converter free tool lets you convert image to pdf online without registration or watermark.',
        },
      },
      {
        '@type': 'Question',
        name: 'How do I combine images to pdf or add image to pdf?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Upload multiple photos, drag/reorder them as needed, set margins, and click convert to merge image to pdf instantly.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I compress image to pdf 200kb for official forms?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, our images to pdf maker optimizes output files so you can easily create image to pdf 200kb sized documents for job portals and applications.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does this compare to i love pdf image to pdf, 11zon image to pdf, or pi7 image to pdf?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Unlike 11zon, pi7, or i love pdf, our tool performs 100% client-side conversion for maximum speed, complete privacy, and no file size restrictions.',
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