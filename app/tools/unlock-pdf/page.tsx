import { Metadata } from 'next';
import UnlockPdfClient from './UnlockPdfClient';

export const metadata: Metadata = {
  title: 'Free PDF Unlocker Online',
  description: 'Instant free PDF password remover online. Remove password protection, restrictions, and security from e-Aadhaar, bank statements, and protected PDF files safely in your browser.',
  alternates: {
    canonical: 'https://ilovefiles.in/tools/unlock-pdf',
  },
  openGraph: {
    title: 'Free PDF Unlocker Online - PDF Password Remover | iLoveFiles',
    description: 'Remove PDF password online free. Decrypt protected PDFs, bank statements, and Aadhaar card PDFs directly in your browser.',
    url: 'https://ilovefiles.in/tools/unlock-pdf',
    type: 'website',
  },
};

export default function UnlockPdfPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'PDF password remove online free me kaise kare?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Aap simple steps me PDF file upload karke, password enter karke Unlock PDF button par click kar sakte hain. Aapki file browser me hi instantly decrypt ho jayegi.',
        },
      },
      {
        '@type': 'Question',
        name: 'Aadhaar card PDF password remove aur bank statement PDF unlock kar sakte hain?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Haan, e-Aadhaar PDF, PAN card PDF, aur bank statement PDFs ka password enter karke unhe permanent unlock and save kiya ja sakta hai.',
        },
      },
      {
        '@type': 'Question',
        name: 'Kya PDF password remove without knowing password possible hai?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Agar PDF me edit/print restriction hai (Owner Password), to ye tool usse bina password ke instantly remove kar deta hai. Lekin agar PDF open karne ke liye User Password set hai, to legal/security standards ke mutabiq correct password enter karna zaroori hai.',
        },
      },
      {
        '@type': 'Question',
        name: 'Kya ye PDF password remover tool secure hai?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Bilkul! Ye tool 100% client-side WebAssembly engine par kaam karta hai. Aapki files server par upload nahi hoti, isliye aapka private data completely safe rehta hai.',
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
      <UnlockPdfClient />
    </>
  );
}