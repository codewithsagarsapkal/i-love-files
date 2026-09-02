import { Metadata } from 'next';
import ExifCleanerClient from './ExifCleanerClient';

export const metadata: Metadata = {
  title: 'Remove EXIF Data & GPS Location from Photos Online',
  description:
    'Free online EXIF cleaner tool. Strip hidden camera metadata, GPS location coordinates, phone details, and timestamps from JPG, PNG, and WebP images instantly in your browser.',
  keywords: [
    'exif remover',
    'remove gps location from photo',
    'photo metadata cleaner',
    'strip photo metadata online',
    'privacy photo cleaner',
    'remove camera metadata',
    'image privacy cleaner',
    'clean photo exif data'
  ],
  alternates: {
    canonical: 'https://ilovefiles.com/tools/exif-cleaner',
  },
  openGraph: {
    title: 'Remove EXIF Data & GPS Location from Photos Online | iLoveFiles',
    description:
      'Protect your privacy by stripping sensitive camera metadata and GPS location tags from images before sharing online.',
    url: 'https://ilovefiles.com/tools/exif-cleaner',
    siteName: 'iLoveFiles',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Remove EXIF Data & GPS Location from Photos Online | iLoveFiles',
    description:
      'Clean hidden location and camera EXIF data from photos instantly without downloading any software.',
  },
};

export default function ExifCleanerPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is EXIF data and why should I remove it?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'EXIF (Exchangeable Image File Format) data contains hidden information embedded in your photos, including exact GPS coordinates, camera model, date, time, and camera settings. Removing this data protects your privacy when sharing photos publicly.',
        },
      },
      {
        '@type': 'Question',
        name: 'Are my photos uploaded to any server during cleaning?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. All photo processing and EXIF metadata stripping occur 100% locally inside your web browser. Your images are never sent or stored on external servers.',
        },
      },
      {
        '@type': 'Question',
        name: 'Does removing EXIF metadata lower image quality?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. The image pixel data is re-rendered onto a fresh HTML5 canvas container without altering visual sharpness, resolution, or clarity.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I clean multiple photos at once?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. You can select multiple JPG, PNG, or WebP images, inspect their metadata side-by-side, clean them in bulk, and download all safe photos in a single ZIP file.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      
      {/* Interactive Tool UI Component & Content */}
      <ExifCleanerClient />
    </>
  );
}