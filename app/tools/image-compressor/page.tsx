import { Metadata } from 'next';
import ImageCompressorClient from './imagecompressorClient';

export const metadata: Metadata = {
  title: 'Free Bulk Image Compressor Online',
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
    title: 'Free Bulk Image Compressor Online | iLoveFiles',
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
        'name': 'How do I compress images to an exact file size like 20kb or 50kb?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Upload your image into our bulk compressor, select your target dimension or quality slider, and our browser engine will dynamically shrink the image data until it matches your required size threshold. You can instantly verify the output file size before downloading.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Is my personal image data secure and private on ilovefiles?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes, 100% secure. Unlike other online converters that upload your photos to remote servers, ilovefiles executes all compression processes locally inside your web browser. Your private pictures never leave your device storage.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Can I compress multiple images at the same time (Batch Processing)?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Absolutely! You can select and upload dozens of JPG, PNG, or WebP files simultaneously. Our bulk processor handles all images in parallel and packages them into a convenient ZIP archive for quick downloading.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Will compressing photos reduce their visual quality noticeably?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Our intelligent quantization algorithm removes hidden metadata (EXIF) and optimizes color palettes with minimal perceptible loss. The resulting image maintains exceptional clarity while drastically cutting down megabytes.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Do I need to install any software or browser extension to use this tool?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'No installation needed whatsoever! ilovefiles is completely web-based and runs directly inside Chrome, Safari, Firefox, or Edge on both desktop computers and mobile phones.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Are there any hidden charges or daily usage limits?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'None at all. ilovefiles is 100% free with unlimited conversions. There are no paywalls, premium tiers, or registration walls blocking your access.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Which image formats are supported by the compressor?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Our tool supports standard JPEG, JPG, PNG with transparency, and modern WebP image formats seamlessly.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Can I use this image compressor on my mobile phone or tablet?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes! The platform is fully responsive and optimized for Android and iOS devices. You can pick photos directly from your phone gallery and compress them on the go.'
        }
      },
      {
        '@type': 'Question',
        'name': 'How does image compression help improve website SEO and performance?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Large images are the primary cause of slow web pages. By compressing and converting images to lighter formats, web pages load significantly faster, improving Google Core Web Vitals, user retention, and search engine rankings.'
        }
      },
      {
        '@type': 'Question',
        'name': 'What should I do if my compressed image size is still too large?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'If you need an even smaller file size, you can lower the quality slider setting slightly or resize the image dimensions (width/height pixels) before running the compression again.'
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