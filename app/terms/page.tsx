import React from 'react';
import { FileText } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions - I Love Files',
  description: 'Read the terms and conditions for using the web tools and subscription services on I Love Files.',
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-gray-300 text-xs sm:text-sm leading-relaxed">
      <div className="border-b border-white/10 pb-6 space-y-2">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
          <FileText className="w-7 h-7 text-amber-400" /> Terms and Conditions
        </h1>
        <p className="text-xs text-gray-400">Effective Date: August 2026</p>
      </div>

      <div className="space-y-6 glass-card p-6 sm:p-8 rounded-2xl border border-white/10">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">1. Agreement to Terms</h2>
          <p>
            By accessing or using <strong>I Love Files</strong> (`ilovefiles.in`), you agree to be bound by these Terms & Conditions. If you disagree with any part of these terms, you may not access our services or tools.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">2. Acceptable Use of Services</h2>
          <p>You agree not to use I Love Files to:</p>
          <ul className="list-disc pl-5 space-y-1 text-gray-400">
            <li>Upload or process illegal, malicious, or copyrighted content without explicit permission.</li>
            <li>Attempt to bypass rate limits, server security controls, or disrupt the operation of our cloud infrastructure.</li>
            <li>Use automated bots or scripts to scrape or overload our conversion engines.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">3. User Accounts & Subscriptions</h2>
          <p>
            Free tier users are granted a limited daily usage quota. Pro Plan memberships unlock unlimited file operations. Subscriptions are billed on a non-refundable monthly, 6-month, or annual basis through authorized payment gateways (Razorpay).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">4. Intellectual Property</h2>
          <p>
            You retain full ownership rights over all files you upload to I Love Files. We claim zero ownership or rights to your processed files.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">5. Termination</h2>
          <p>
            We reserve the right to suspend or terminate accounts violating our security guidelines or engaged in fraudulent activity without prior notice.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">6. Changes to Terms</h2>
          <p>
            We reserve the right to update these terms at any time. Continued use of the website following changes constitutes acceptance of the new terms.
          </p>
        </section>
      </div>
    </div>
  );
}