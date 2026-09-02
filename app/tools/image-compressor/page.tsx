import { Metadata } from 'next';
import ImageCompressorClient from './imagecompressorClient';

export const metadata: Metadata = {
  title: 'Free Image Compressor Online',
  description: 'Use the best free bulk image compressor online on ilovefiles. Easily reduce image size, convert formats, and compress JPG, JPEG, and PNG files to 20kb, 50kb, 100kb, 200kb, or 1MB instantly in your browser.',
  keywords: [
    'image compressor to 20kb',
    'image compressor to 100kb',
    'image compressor to 200kb',
    'image compressor online',
    'image compressor free',
    'image compressor to 500kb',
    'image compressor to 1mb',
    'image compressor to 30kb',
    'image compressor to 50kb',
    'jpg image compressor',
    'i love image compressor',
    'ilovefiles image compressor',
    'bulk image compressor',
    'jpeg image compressor',
    'image size compressor',
    'images compressor',
    'image to pdf compressor',
    'image file compressor',
    'image to jpeg compressor'
  ],
  alternates: {
    canonical: 'https://ilovefiles.in/tools/image-compressor',
  },
  openGraph: {
    title: 'Free Bulk Image Compressor Online - Reduce Image Size Instantly | iLoveFiles',
    description: 'Compress unlimited images online for free on ilovefiles. Adjust quality, change formats, and download as ZIP or individually.',
    url: 'https://ilovefiles.in/tools/image-compressor',
    type: 'website',
  },
};

export default function ImageCompressorPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'Is this online image compressor free to use on ilovefiles?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes, our image compressor on ilovefiles is 100% free with unlimited usage. There are no daily limits, paywalls, or account registration requirements.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Can I compress images to specific sizes like 20kb, 50kb, or 100kb?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes! You can choose compression presets and target formats like JPG, PNG, and WebP to quickly reduce your file size for online forms and web applications.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Are my private photos safe when using this image size compressor?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Absolutely. All image compression happens locally inside your browser, ensuring your pictures are never uploaded or stored on external servers.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Can I compress multiple images in bulk at once?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes, you can drag and drop multiple image files simultaneously, compress them all with a single click, and download them together in a convenient ZIP archive.'
        }
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <ImageCompressorClient />
    </>
  );
}