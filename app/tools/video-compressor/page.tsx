import { Metadata } from 'next';
import VideoCompressorClient from './VideoCompressorClient';

export const metadata: Metadata = {
  title: 'Free Video Compressor Online',
  description:
    'Compress MP4, WebM, MOV, AVI, and MKV videos online for free without losing quality. 100% secure browser-side compression with no file size limits or server uploads on iLoveFiles.',
  keywords: [
    'video compressor',
    'compress mp4 online',
    'reduce video size',
    'webm compressor',
    'mov compressor',
    'batch video compression',
    'free video reducer',
    'browser video compressor',
    'ilovefiles video compressor',
  ],
  authors: [{ name: 'iLoveFiles' }],
  alternates: {
    canonical: 'https://ilovefiles.in/tools/video-compressor',
  },
  openGraph: {
    title: 'Free Video Compressor Online - iLoveFiles',
    description:
      'Reduce video file sizes instantly inside your browser. Supports MP4, WebM, MOV, AVI, and MKV formats with zero quality loss.',
    url: 'https://ilovefiles.in/tools/video-compressor',
    siteName: 'iLoveFiles',
    type: 'website',
    images: [
      {
        url: 'https://ilovefiles.in/og-video-compressor.png',
        width: 1200,
        height: 630,
        alt: 'iLoveFiles Advanced Video Compressor',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Advanced Online Video Compressor | iLoveFiles',
    description:
      'Compress MP4, WebM, MOV, AVI, and MKV videos directly in your browser without quality loss.',
    images: ['https://ilovefiles.in/og-video-compressor.png'],
  },
};

export default function VideoCompressorPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'Advanced Video Compressor',
        url: 'https://ilovefiles.in/tools/video-compressor',
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'All',
        browserRequirements: 'Requires JavaScript and HTML5 canvas/media support',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          // Original 3 FAQs
          {
            '@type': 'Question',
            name: 'Which video formats are supported for compression?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'The Advanced Video Compressor fully supports MP4, WebM, MOV, AVI, and MKV formats.',
            },
          },
          {
            '@type': 'Question',
            name: 'Are my videos uploaded to any server?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No. All video compression takes place locally inside your web browser using HTML5 and MediaRecorder APIs. Your files never leave your device.',
            },
          },
          {
            '@type': 'Question',
            name: 'Is there any file size limit or watermark added?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'There are no watermarks, no daily limits, and no strict file size restrictions on iLoveFiles.',
            },
          },
          // 6 New FAQs Added Below
          {
            '@type': 'Question',
            name: 'How can I compress videos without losing visual quality?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'You can adjust the target quality or bitrate settings before compressing. Keeping the original resolution while slightly lowering the video bitrate significantly reduces file size with imperceptible quality loss.',
            },
          },
          {
            '@type': 'Question',
            name: 'Does compressing a video reduce its resolution?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Not automatically. You can choose to maintain the original resolution (1080p, 4K, etc.) or downscale it to 720p or 480p if you need extreme file size reduction for email or messaging apps.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can I batch compress multiple videos at once on iLoveFiles?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes! You can drag and drop multiple video files simultaneously, apply uniform compression settings, and process them all directly in your browser.',
            },
          },
          {
            '@type': 'Question',
            name: 'Why is client-side browser video compression safer?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Client-side processing guarantees complete privacy because your private videos are never sent over the internet or saved to remote cloud servers.',
            },
          },
          {
            '@type': 'Question',
            name: 'Which video format yields the smallest file size?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'MP4 (H.264/AAC) and WebM (VP9/Opus) formats offer the best compression efficiency, maintaining high clarity at smaller file sizes compared to AVI or MOV.',
            },
          },
          {
            '@type': 'Question',
            name: 'Does this free video compressor work on mobile devices?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes, iLoveFiles Video Compressor is fully responsive and works seamlessly across Android smartphones, iPhones, iPads, PCs, and Macs using modern browsers like Chrome, Safari, or Firefox.',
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
      <VideoCompressorClient />
    </>
  );
}