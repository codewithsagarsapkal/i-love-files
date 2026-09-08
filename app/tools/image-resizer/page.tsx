import type { Metadata } from 'next';
import ImageResizerClient from './ImageResizerClient';

// Canonical base URL
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ilovefiles.in';

// 1. Next.js App Router Metadata Export (SEO)
export const metadata: Metadata = {
  title: 'Free Image Resizer Online in KB, MB, CM & Pixels',
  description: 'Resize image to 20kb, 50kb, 100kb, or 200kb instantly. Free online bulk image resizer in pixels, cm & inches with zero quality loss. 100% private browser processing.',
  keywords: [
    'image resizer in kb',
    'resize image to 20kb',
    'image resizer 50kb',
    'image resizer 100kb',
    'image resizer 200kb',
    'image resizer in mb',
    'image resizer in cm',
    'image resizer in pixels',
    'simple image resizer',
    'bulk image resizer',
    'pi7 image resize',
    'ip7 image resizer',
    'adobe image resizer',
    'ai image resizer',
    'image dimension resizer',
    'ilovefiles image resizer'
  ],
  alternates: {
    canonical: `${baseUrl}/tools/image-resizer`,
  },
  openGraph: {
    title: 'Free Image Resizer Online in KB, MB, CM & Pixels - iLoveFiles',
    description: 'Resize single or bulk photos in KB, MB, CM, or pixels instantly. Private in-browser image resizing tool.',
    url: `${baseUrl}/tools/image-resizer`,
    siteName: 'ILoveFiles',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Online Image Resizer in KB & Pixels - ILoveFiles',
    description: 'Change image dimensions and scale file sizes instantly in your browser.',
  },
};

export default function ImageResizerPage() {
  // 2. Structured FAQ Schema (JSON-LD) for Google SERP Rich Results (All 10 FAQs)
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'How can I resize an image to 20kb or 50kb for government exam forms?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Upload your photo in the ILoveFiles Image Resizer tool, enter your target file size limit (e.g. 20KB or 50KB) or lower the quality slider slightly, and click resize. The tool instantly compresses the image while maintaining clear facial visibility required for government portals like UPSC, SSC, and banking exams.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Is my personal photo data safe and secure on ILoveFiles?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes, 100% secure. Unlike other online tools that upload your private photos to remote servers, our tool processes all resizings entirely within your web browser using HTML5 Canvas. Your files never leave your device.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Can I resize multiple images at the same time using bulk resizer?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes! You can select and upload multiple images simultaneously. Our bulk batch resizer will process all your photos together, allowing you to download them individually or as a single convenient ZIP package.'
        }
      },
      {
        '@type': 'Question',
        'name': 'What image formats are supported by this online tool?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'You can upload all standard image formats including JPEG, JPG, PNG, WEBP, and BMP, and export your resized photos into high-quality JPG, PNG, or WebP formats.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Do I need to install any software or application to use this tool?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'No installation or browser extension is required. ILoveFiles is a web-based platform accessible directly from any desktop computer, laptop, tablet, or mobile phone browser.'
        }
      },
      {
        '@type': 'Question',
        'name': 'How does the image dimension resizer work in pixels and cm?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'You can specify exact pixel values for width and height. For physical dimensions like centimeters (cm) or inches, the tool automatically calculates standard DPI equivalents so your prints and uploads fit exact size criteria.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Is there any cost or limit on how many images I can resize?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'No, ILoveFiles Image Resizer is completely free with unlimited conversions. There are no registration forms, hidden paywalls, or watermarks added to your images.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Why is my resized image losing quality?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Quality loss occurs when aggressive compression is applied to reach very small file sizes like 20KB. To minimize blurriness, try reducing the pixel dimensions slightly before lowering the compression quality.'
        }
      },
      {
        '@type': 'Question',
        'name': 'How do I use preset dimensions for social media?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'We provide one-click quick preset buttons for popular social media formats including Instagram square posts, stories, reels, YouTube channel art, and Twitter banners right above the settings panel.'
        }
      },
      {
        '@type': 'Question',
        'name': 'How can I contact support if I face any issue?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'You can reach out to our team anytime via the Contact Us page in the footer. We continuously update our tools to provide the fastest and cleanest experience.'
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
      <ImageResizerClient />
    </>
  );
}