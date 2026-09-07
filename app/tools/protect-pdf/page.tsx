import { Metadata } from 'next';
import ProtectPdfClient from './ProtectPdfClient';

export const metadata: Metadata = {
  title: 'Free Password Protect PDF Online',
  description: 'Password protect PDF file online free. Encrypt PDF documents with AES security, prevent editing, copying, and unauthorized access locally inside your browser.',
  alternates: {
    canonical: 'https://ilovefiles.in/tools/protect-pdf',
  },
  openGraph: {
    title: 'Free Password Protect PDF Online | iLoveFiles',
    description: 'Protect PDF from editing, copying, and viewing. Instant client-side password protection with bank-grade encryption.',
    url: 'https://ilovefiles.in/tools/protect-pdf',
    type: 'website',
  },
};

export default function ProtectPdfPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How to password protect PDF file online free?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Upload your PDF document, click Suggest Password or enter your custom password, confirm it, and click Protect PDF to encrypt your file instantly.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I protect PDF from editing and copying without password leak?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes! Our tool encrypts the PDF document locally in your browser. It protects PDF from copying and editing while ensuring your password and content never touch external servers.',
        },
      },
      {
        '@type': 'Question',
        name: 'How does this compare to Adobe Acrobat password protect PDF or iLovePDF protect PDF?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Unlike cloud-based solutions like iLovePDF or Adobe Acrobat, our browser-native protector PDF tool encrypts files locally, offering faster speeds and complete data privacy.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I convert protected PDF to unprotected or remove password protect PDF later?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'To unpassword protect PDF or convert protected PDF to unprotected, you must enter the original protected PDF password using a PDF protection remover tool. Performing protected PDF unlock without password is restricted due to standard AES security.',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProtectPdfClient />
    </>
  );
}