import { Metadata } from 'next';
import ImageConverterClient from './ImageConverterClient';

export const metadata: Metadata = {
  title: 'Free Image Converter Online - Convert JPG, PNG, WEBP, ICO',
  description: 'Convert JPG to PNG, WEBP to JPG, PNG to ICO, and 4K images instantly in your browser. 100% private, free, fast online image converter with zero quality loss.',
  keywords: [
    'jpeg to png converter',
    'webp to jpg converter',
    'webp to png converter',
    'png to jpg converter',
    'png to ico converter',
    '4k image converter',
    'high resolution image converter',
    'image converter free',
    'i love files image converter',
    'bulk image converter online',
    'transparent png creator'
  ],
  alternates: {
    canonical: 'https://ilovefiles.in/tools/image-converter',
  },
  openGraph: {
    title: 'Free Image Converter Online - Convert JPG, PNG, WEBP, ICO | iLoveFiles',
    description: 'Convert JPG to PNG, WEBP to JPG, PNG to ICO instantly with zero quality loss. 100% private browser conversion.',
    url: 'https://ilovefiles.in/tools/image-converter',
    siteName: 'I Love Files',
    type: 'website',
  },
};

export default function ImageConverterPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'How do I convert image formats online using ILoveFiles?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Simply upload or drag & drop your image files into the converter box, select your target output format (such as PNG, JPG, WebP, or ICO), and click \'Convert Images\'. Your files will be processed instantly right inside your browser.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Is this online image converter completely free to use?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes, 100% free! ILoveFiles imposes no hidden fees, daily conversion limitations, or registration walls. You can convert as many photos as you need without any restrictions.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Are my uploaded photos safe and private?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Absolutely. Unlike traditional cloud converters, our tool performs all conversions locally using client-side browser scripting. Your confidential images never touch any external server.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Can I convert multiple images at once (Batch Conversion)?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes! You can select and upload multiple image files simultaneously. Once processed, you can download them individually or grab the entire batch packaged neatly inside a ZIP file.'
        }
      },
      {
        '@type': 'Question',
        'name': 'How do I convert WebP images to standard JPG format?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Upload your WebP image files into our converter tool, select \'JPG / JPEG\' as your target output extension, and click convert. You can then download your standard image instantly.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Will converting my images reduce their high-definition quality?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Our system is optimized to retain maximum visual fidelity. However, lossy formats like JPEG apply slight compression to decrease file size, whereas PNG and WebP lossless settings preserve pixel perfection.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Can I create website favicons (.ico) from PNG or JPG files?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes, you can easily upload any square PNG or JPG logo graphic and convert it directly into an .ICO file format for your website browser tab icon.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Do I need to install any browser extension or software?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'No software installations or browser extensions are required. ILoveFiles operates entirely web-based on modern desktop and mobile browsers.'
        }
      },
      {
        '@type': 'Question',
        'name': 'What is the maximum file size limit for image uploads?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Because processing happens directly in your browser\'s local memory, you can convert high-resolution 4K and large 3000x3000px photographs effortlessly depending on your device RAM.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Will converted images contain any branding watermarks?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Never. All files converted through ILoveFiles remain clean, professional, and entirely free of promotional watermarks or logos.'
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
      <ImageConverterClient />
    </>
  );
}