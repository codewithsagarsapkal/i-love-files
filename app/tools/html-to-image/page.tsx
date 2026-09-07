import { Metadata } from 'next';
import HtmlToImageClient from './HtmlToImageClient';

export const metadata: Metadata = {
  title: 'Free HTML to Image Converter Online | iLoveFiles',
  description:
    'Free online HTML and Webpage to Image converter. Easily convert HTML code, CSS, SVG, and live web pages into high-quality PNG, JPEG, or WebP images. Fast, secure, and browser-based full-page screenshot generator.',
  keywords: [
    'html to image',
    'html to image converter',
    'html to image converter online',
    'html to image online',
    'html to image converter free',
    'html to image generator',
    'html to image free',
    'convert html to image',
    'html code to image converter',
    'html code to image',
    'html css to image',
    'html file to image',
    'html link to image',
    'html convert to image',
    'html css to image converter',
    'webpage screenshot generator',
    'full page screenshot online',
  ],
  alternates: {
    canonical: 'https://technosagar.in/tools/html-to-image',
  },
  openGraph: {
    title: 'Free HTML to Image Converter Online | iLoveFiles',
    description:
      'Convert HTML code and live web pages to high-resolution full-page images instantly in your browser. Supports PNG, JPEG, and WebP.',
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
        name: 'How does the HTML to Image converter work?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Our tool parses the DOM structure of your inserted URL or raw HTML template directly inside your web browser, rendering all styles, fonts, and images into a high-fidelity visual canvas before exporting it as a downloadable PNG, JPG, or WebP file.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is my data and URL content secure while converting?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, absolutely. All processing is executed completely client-side in your local browser environment. We do not store, log, or transmit your input code, URLs, or generated images to any external databases.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I capture the entire webpage from top to bottom?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! Unlike standard browser screenshot shortcuts that get cut off at the fold, our tool captures the full scrollable height of the webpage, ensuring you get a seamless image from header to footer without awkward cropping.',
        },
      },
      {
        '@type': 'Question',
        name: 'Which image format should I choose: PNG, JPG, or WebP?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Choose PNG if you need lossless quality and sharp text clarity. Choose JPG for smaller file sizes when sharing quickly. Choose WebP if you want modern compression with optimal balance between quality and performance.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do I need to install any software or browser extensions?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No installation is required whatsoever. This is a fully web-based utility accessible instantly from Google Chrome, Safari, Firefox, Edge, or any mobile browser.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I use this tool on my smartphone or tablet?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, our converter is fully responsive and optimized for mobile devices, tablets, and desktop computers, allowing you to capture webpage screenshots on the go.',
        },
      },
      {
        '@type': 'Question',
        name: 'Are there any file size or webpage length limits?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'The tool is engineered to handle standard web layouts and deep scrolling pages smoothly. However, extremely heavy web pages with massive embedded multimedia files may depend on your local browser memory.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is this HTML to Image converter completely free to use?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, the tool is 100% free with no hidden subscription fees, watermark overlays, or daily conversion caps.',
        },
      },
      {
        '@type': 'Question',
        name: 'Why do some external websites fail to render in URL capture?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Some external websites implement strict CORS (Cross-Origin Resource Sharing) security policies or server-side bot blockers that restrict third-party frame embedding. For such sites, copying the raw HTML/CSS snippet directly provides a reliable workaround.',
        },
      },
      {
        '@type': 'Question',
        name: 'How can this tool help me with Google AdSense approval?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'By pairing our interactive utility tool with extensive, high-value descriptive text, guides, and FAQs, your webpage provides deep contextual value to visitors, preventing "Low Value Content" flags during automated reviews.',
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