import { Metadata } from 'next';
import MOVtoMP4ConverterClient from './MOVtoMP4ConverterClient';

const PAGE_URL = 'https://ilovefiles.in/tools/mov-to-mp4';

export const metadata: Metadata = {
  title: 'Free MOV to MP4 Converter Online',
  description:
    'Convert MOV video files to MP4 format online for free. Enjoy fast batch conversion, resolution controls, and 100% browser-side privacy with no file limits or watermarks on iLoveFiles.',
  keywords: [
    'mov to mp4',
    'convert mov to mp4 online',
    'free mov to mp4 converter',
    'quicktime to mp4',
    'batch video converter',
    'browser side video converter',
    'ilovefiles mov to mp4',
  ],
  authors: [{ name: 'iLoveFiles' }],
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'Free MOV to MP4 Converter Online | iLoveFiles',
    description:
      'Convert Apple MOV videos to universally supported MP4 format quickly and securely inside your browser.',
    url: PAGE_URL,
    siteName: 'iLoveFiles',
    type: 'website',
    images: [
      {
        url: 'https://ilovefiles.in/og-mov-to-mp4.png',
        width: 1200,
        height: 630,
        alt: 'iLoveFiles Advance MOV to MP4 Converter Tool',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Advance MOV to MP4 Converter Online | iLoveFiles',
    description:
      'Fast, free, and secure MOV to MP4 conversion with custom resolution and quality options.',
    images: ['https://ilovefiles.in/og-mov-to-mp4.png'],
  },
};

export default function MOVToMP4Page() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'Advance MOV to MP4 Converter',
        url: PAGE_URL,
        operatingSystem: 'All',
        applicationCategory: 'MultimediaApplication',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        description:
          'Free browser-based tool to convert MOV video files to high-quality MP4 format without server uploads.',
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          // Original 4 FAQs
          {
            '@type': 'Question',
            name: 'Is converting MOV to MP4 on iLoveFiles completely free?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes! Our MOV to MP4 converter is 100% free with no watermarks and no registration required. Videos up to about 1.8 GB are supported.',
            },
          },
          {
            '@type': 'Question',
            name: 'Are my private video files uploaded to any server?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No. All video conversions are performed locally inside your web browser using WebAssembly and client-side processing. Your files never leave your device.',
            },
          },
          {
            '@type': 'Question',
            name: 'Why should I convert MOV files to MP4?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'MOV is Apple QuickTime format which often fails to play on Windows, Android, and TV devices. MP4 is universally supported across almost all platforms and web browsers.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can I convert multiple MOV videos in batch?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes, you can drop multiple MOV files, process them all together, and download them individually or as a ZIP archive.',
            },
          },
          // 6 New FAQs Added
          {
            '@type': 'Question',
            name: 'How do I convert QuickTime MOV files on a Windows PC?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Simply select your MOV files on iLoveFiles and convert them directly in your Chrome, Edge, or Firefox browser without needing QuickTime or iTunes installed.',
            },
          },
          {
            '@type': 'Question',
            name: 'Does converting MOV to MP4 reduce video quality?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Not unless you choose to lower the bitrate or resolution. By default, iLoveFiles uses optimal compression algorithms to preserve high visual clarity.',
            },
          },
          {
            '@type': 'Question',
            name: 'Is there any file size limit for converting MOV files?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Videos up to about 1.8 GB can be converted. The conversion runs in your browser, so the limit comes from your device memory rather than an upload cap. If the video already uses H.264, the conversion finishes in seconds without any quality loss.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can I change video resolution during MOV to MP4 conversion?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes, you can keep original dimensions or downscale to 1080p, 720p, or custom resolutions before finalizing your conversion.',
            },
          },
          {
            '@type': 'Question',
            name: 'Why is client-side WebAssembly conversion faster?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Client-side processing eliminates upload and download wait times. Your computer processes the media file directly in real-time.',
            },
          },
          {
            '@type': 'Question',
            name: 'Will converted MP4 files work on iPhones and Android devices?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes, H.264/AAC encoded MP4 files produced by iLoveFiles are 100% compatible with iOS, Android, macOS, Windows, Linux, and Smart TVs.',
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MOVtoMP4ConverterClient />
    </>
  );
}