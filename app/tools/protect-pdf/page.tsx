import { Metadata } from 'next';
import ProtectPdfClient from './ProtectPdfClient';

export const metadata: Metadata = {
  title: 'Free Password Protect PDF Online',
  description: 'Password protect PDF file online free. Encrypt PDF documents with AES security, prevent editing, copying, and unauthorized access locally inside your browser.',
  alternates: {
    canonical: 'https://ilovefiles.in/tools/protect-pdf',
  },
  openGraph: {
    title: 'Free Password Protect PDF Online - iLoveFiles',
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
        name: 'Is my PDF or password uploaded anywhere?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. The PDF is encrypted inside your browser, so neither the file nor the password is sent to a server.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I remove the password later?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, as long as you know the password. Open the Unlock PDF tool, enter the password once, and download a copy without it. If the password is lost, the file cannot be opened, so keep it somewhere safe.',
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