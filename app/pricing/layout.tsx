import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pricing & Plans',
  description: 'Simple, transparent pricing for I Love Files. Choose the perfect plan to convert, merge, compress, and edit unlimited files with lightning speed.',
  alternates: {
    canonical: '/pricing',
  },
  openGraph: {
    title: 'Pricing & Plans - ILoveFiles',
    description: 'Simple, transparent pricing for I Love Files. Choose the perfect plan to convert, merge, compress, and edit unlimited files with lightning speed.',
    url: 'https://ilovefiles.in/pricing',
  },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}