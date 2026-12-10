import { Metadata } from 'next';
import HtmlToImageClient from './HtmlToImageClient';

const TOOL_URL = 'https://ilovefiles.in/tools/html-to-image';

export const metadata: Metadata = {
  title: 'Free Webpage to Image - Full-Page Screenshot Online',
  description:
    'Take a full-page screenshot of any public webpage and download it as PNG, JPG or WebP. Free, no sign-up, no watermark.',
  alternates: {
    canonical: TOOL_URL,
  },
  openGraph: {
    title: 'Free Webpage to Image - Full-Page Screenshot Online - iLoveFiles',
    description: 'Paste a URL and get a full-page screenshot as PNG, JPG or WebP.',
    url: TOOL_URL,
    type: 'website',
  },
};

// FAQ structured data must match the FAQ shown on the page (HtmlToImageClient.tsx).
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How does this tool work?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Paste the address of a public webpage. A screenshot service opens the page in a real browser, captures it at the width you choose, and sends the image back so you can download it as PNG, JPG or WebP.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is the webpage address sent anywhere?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. To capture the page, the URL is sent to the screenshot service (Microlink), which loads the page from its servers. Only use addresses of public pages. Pages behind a login, and private links with tokens in them, should not be captured here.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I capture the entire webpage from top to bottom?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Turn on full-page mode and the whole scrollable page is captured, not just the part visible on screen.',
      },
    },
    {
      '@type': 'Question',
      name: 'Why do some websites fail to capture?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Some sites block automated browsers, show a cookie or login wall, or load content only after you scroll or click. Those pages may come out blank or incomplete.',
      },
    },
  ],
};

export default function HtmlToImagePage() {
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
