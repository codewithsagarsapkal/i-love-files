import { Metadata } from 'next';
import QRCodeGeneratorClient from './qrcodegeneratorClient';

// 1. FULL ROBUST SEO METADATA (Server Side)
export const metadata: Metadata = {
  title: 'Free QR Code Generator Online',
  description:
    'Generate free, custom, and permanent QR codes for URLs, Wi-Fi, Text, Email, and Phone numbers. Download high-resolution PNG images with zero limits and 100% privacy.',
  keywords: [
    'QR code generator',
    'free QR code maker',
    'custom QR code',
    'wifi QR code generator',
    'download QR code PNG',
    'ilovefiles tools',
  ],
  authors: [{ name: 'ilovefiles' }],
  creator: 'ilovefiles',
  publisher: 'ilovefiles',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: 'https://ilovefiles.com/tools/qr-code-generator',
  },
  openGraph: {
    title: 'Free QR Code Generator Online | iLoveFiles',
    description:
      'Create custom, permanent QR codes instantly. Support for URLs, Wi-Fi passwords, vCards, and plain text with zero server tracking.',
    url: 'https://ilovefiles.com/tools/qr-code-generator',
    siteName: 'ilovefiles',
    images: [
      {
        url: 'https://ilovefiles.com/og-qr-generator.png',
        width: 1200,
        height: 630,
        alt: 'ilovefiles Free QR Code Generator Tool',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free QR Code Generator | ilovefiles',
    description:
      'Generate custom high-res QR codes for Wi-Fi, links, and text. Fast, browser-based, and permanent.',
    images: ['https://ilovefiles.com/og-qr-generator.png'],
  },
};

// 2. FAQ SCHEMA (Structured Data for Google Rich Snippets)
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Are the generated QR codes free and permanent?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes! All QR codes generated on ilovefiles are 100% free, static, and will never expire. You can use them for personal or commercial projects indefinitely.',
      },
    },
    {
      '@type': 'Question',
      name: 'Are my input details safe and private?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Absolutely. All QR code generation is performed locally inside your browser client memory. No Wi-Fi passwords, text, or links are ever sent to external cloud servers.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I customize the colors and size of my QR code?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes, you can easily select custom foreground and background colors as well as adjust the output resolution/size before downloading.',
      },
    },
    {
      '@type': 'Question',
      name: 'What format can I download the QR code in?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'You can download your custom QR code as a high-resolution PNG image directly ready for printing or digital sharing.',
      },
    },
  ],
};

export default function QRCodeGeneratorPage() {
  return (
    <>
      {/* Google Structured Data / JSON-LD Schema Injection */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      
      {/* Interactivity passes over to the Client Component */}
      <QRCodeGeneratorClient />
    </>
  );
}