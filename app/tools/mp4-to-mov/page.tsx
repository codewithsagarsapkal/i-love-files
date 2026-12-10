import { Metadata } from 'next';
import MP4toMOVConverterClient from './MP4toMOVConverterClient';

const PAGE_URL = 'https://ilovefiles.in/tools/mp4-to-mov';

export const metadata: Metadata = {
  title: 'Free MP4 to MOV Converter Online',
  description:
    'Convert MP4 video files to Apple QuickTime MOV format online for free. Fast batch processing, resolution controls, and 100% browser-side privacy with zero file limits on iLoveFiles.',
  keywords: [
    'mp4 to mov',
    'convert mp4 to mov online',
    'free mp4 to mov converter',
    'mp4 to quicktime',
    'batch video converter',
    'browser side video converter',
    'ilovefiles',
    'ilovefiles mp4 to mov'
  ],
  authors: [{ name: 'iLoveFiles' }],
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'Free MP4 to MOV Converter Online — iLoveFiles',
    description:
      'Convert MP4 videos to Apple QuickTime MOV format quickly and securely inside your web browser with iLoveFiles.',
    url: PAGE_URL,
    siteName: 'iLoveFiles',
    type: 'website',
    images: [
      {
        url: 'https://ilovefiles.in/og-mp4-to-mov.png',
        width: 1200,
        height: 630,
        alt: 'Advanced MP4 to MOV Converter Tool — iLoveFiles',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Advanced MP4 to MOV Converter Online | iLoveFiles',
    description:
      'Fast, free, and secure MP4 to MOV conversion with custom resolution and quality options.',
    images: ['https://ilovefiles.in/og-mp4-to-mov.png'],
  },
};

export default function MP4ToMOVPage() {
  // Structured Data (JSON-LD) for SEO
  const jsonLdSoftware = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Advanced MP4 to MOV Converter',
    url: PAGE_URL,
    operatingSystem: 'All',
    applicationCategory: 'MultimediaApplication',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description:
      'Free browser-based tool to convert MP4 video files to high-quality MOV QuickTime format without uploading data to servers.',
  };

  const jsonLdFaq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      // Original 4 FAQs
      {
        '@type': 'Question',
        name: 'Is converting MP4 to MOV on iLoveFiles completely free?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! Our MP4 to MOV converter is 100% free with no watermarks and no registration required. Videos up to about 1.8 GB are supported.',
        },
      },
      {
        '@type': 'Question',
        name: 'Are my private video files uploaded to any external server?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. All video conversions happen locally inside your web browser using WebAssembly technology. Your files never leave your computer or phone.',
        },
      },
      {
        '@type': 'Question',
        name: 'Why should I convert MP4 files to MOV format?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'MOV is Apple native QuickTime format designed for seamless editing in Final Cut Pro, iMovie, and macOS media workflows.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I convert multiple MP4 videos at once?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, you can drag and drop multiple MP4 files, batch convert them together, and download all resulting MOV files.',
        },
      },
      // 6 New FAQs Added Below
      {
        '@type': 'Question',
        name: 'Does converting MP4 to MOV reduce video quality?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No, converting MP4 to MOV preserves high video clarity as the tool maintains original resolution and frame parameters during conversion.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I convert MP4 files to MOV on Windows or Android?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! Because iLoveFiles performs client-side conversion directly inside your browser, it works on Windows, Android, iOS, Mac, and Linux without software installation.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is MOV compatible with Windows Media Player and VLC?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, modern media players like VLC, Windows Media Player, and QuickTime player seamlessly support converted MOV video files.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the main difference between MP4 and MOV formats?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'MP4 is universally compatible across mobile devices and web platforms, whereas MOV is optimized for Apple software, QuickTime, and professional editors like Final Cut Pro and DaVinci Resolve.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do I need to sign up or create an account to use the tool?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No account registration, email login, or subscription is required to convert files on iLoveFiles.',
        },
      },
      {
        '@type': 'Question',
        name: 'How fast is the browser-side MP4 to MOV conversion?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Conversion happens almost instantly within seconds because all video encoding takes place locally using your device processing power.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSoftware) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }}
      />
      <MP4toMOVConverterClient />
    </>
  );
}