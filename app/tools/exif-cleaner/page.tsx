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
    canonical: 'https://ilovefiles.in/tools/exif-cleaner',
  },
  openGraph: {
    title: 'Remove EXIF Data & GPS Location from Photos Online - iLoveFiles',
    description:
      'Protect your privacy by stripping sensitive camera metadata and GPS location tags from images before sharing online.',
    url: 'https://ilovefiles.in/tools/exif-cleaner',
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
          text: 'EXIF (Exchangeable Image File Format) metadata contains hidden information embedded in your photos, including exact GPS coordinates, camera model, date, time, and camera settings. Removing this data protects your privacy when sharing photos publicly.',
        },
      },
      {
        '@type': 'Question',
        name: 'Are my photos uploaded to any external server during cleaning?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No, absolutely not! ilovefiles uses advanced client-side browser processing technology. Your images are parsed, read, and sanitized directly within your browser memory using HTML5 APIs and JavaScript. Your confidential files never leave your device.',
        },
      },
      {
        '@type': 'Question',
        name: 'Does removing EXIF data reduce the visual quality or resolution of my photos?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Never. Our cleaning utility only strips the textual metadata headers embedded in the file container. It leaves the core image pixel matrix and compression untouched, ensuring 100% original visual fidelity and resolution.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I process and clean multiple images at the same time?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! You can upload multiple JPEG, PNG, or WebP images simultaneously, review their individual metadata tags, clean them in bulk, and download them conveniently packed into a single compressed ZIP archive.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do I need to create an account or install software to use this tool?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No registration, sign-up, email verification, or browser extension installation is required. The tool is 100% web-based, free to use, and accessible instantly on any device.',
        },
      },
      {
        '@type': 'Question',
        name: 'What types of hidden information does this tool successfully erase?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Our tool erases GPS latitude/longitude coordinates, altitude data, device hardware serial numbers, author tags, software edits, color space profiles, camera serial numbers, and original timestamps.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is this EXIF cleaner compatible with mobile phones and tablets?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, our responsive web interface works seamlessly across all modern smartphones (iOS Safari, Android Chrome) and desktop web browsers (Chrome, Firefox, Edge, Safari).',
        },
      },
      {
        '@type': 'Question',
        name: 'Why do social media platforms sometimes strip EXIF data automatically?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Major social networks strip metadata to reduce bandwidth consumption and protect user privacy. However, uploading raw photos to forums, classifieds, direct file-sharing links, or open blogs often preserves this sensitive location data unless pre-cleaned.',
        },
      },
      {
        '@type': 'Question',
        name: 'How can I verify if my downloaded image is fully clean?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'You can upload your newly cleaned image back into our tool dropzone. The inspection panel will confirm that all GPS and camera metadata tags have been successfully purged.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is there any daily conversion or file size limit?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'There are no artificial limits or paywalls on ilovefiles. You can clean as many photos as you need completely free of charge.',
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