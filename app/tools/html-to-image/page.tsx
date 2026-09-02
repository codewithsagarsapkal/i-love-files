import { Metadata } from 'next';
import HtmlToImageClient from './HtmlToImageClient';

export const metadata: Metadata = {
  title: 'Free HTML to Image Converter Online',
  description:
    'Free online HTML to Image converter. Easily convert HTML code, CSS, SVG, and web pages into high-quality PNG or JPEG images. Fast, secure, and browser-based HTML to image generator.',
  keywords: [
    'html to image',
    'html to image converter',
    'html to image npm',
    'html to image converter online',
    'html to image online',
    'html to image converter free',
    'html to image generator',
    'html to image free',
    'html to image python',
    'html to image api',
    'convert html to image',
    'node html to image',
    'code html to image',
    'svg html to image',
    'convert code html to image',
    'create html to image',
    'css html to image',
    'add html to image',
    'link html to image',
    'html code to image converter',
    'html code to image',
    'html css to image',
    'html file to image',
    'html link to image',
    'html convert to image',
    'html css to image converter',
    'html svg to image',
    'html tag to image',
  ],
  alternates: {
    canonical: 'https://technosagar.in/tools/html-to-image',
  },
  openGraph: {
    title: 'Free HTML to Image Converter Online - iLoveFiles',
    description:
      'Convert HTML code to high-resolution images instantly in your browser. Supports HTML, CSS, inline styles, and SVG.',
    url: 'https://technosagar.in/tools/html-to-image',
    type: 'website',
  },
};

export default function HtmlToImagePage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How does the HTML/URL to Image Converter work?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Simply paste any public web page URL into the input field, choose your preferred viewport (Desktop, Tablet, or Mobile), and select the output image format (PNG, JPEG, WebP). Our tool renders the full HTML, CSS, and dynamic graphics directly into a high-resolution pixel-perfect image.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I convert protected or login-required URLs?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Currently, the tool can only render publicly accessible websites. Pages behind authentication walls, password prompts, or private local environments (localhost) cannot be reached.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is there any limit on how many Webpages I can convert?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No! This tool is 100% free with unlimited conversions. There are no daily limits, paywalls, watermarks, or account registration requirements.',
        },
      },
      {
        '@type': 'Question',
        name: 'Are my converted webpage screenshots saved on any server?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. Screenshots are generated on-demand and delivered directly to your session. We do not store, index, or retain any captured images or entered web addresses.',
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
      <HtmlToImageClient />
    </>
  );
}