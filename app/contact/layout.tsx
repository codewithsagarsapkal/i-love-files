import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Have questions, feedback, or need assistance with I Love Files? Get in touch with our support team for fast assistance.',
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: 'Contact Us - iLoveFiles',
    description: 'Have questions, feedback, or need assistance with I Love Files? Get in touch with our support team for fast assistance.',
    url: 'https://ilovefiles.in/contact',
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}