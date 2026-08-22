import React from 'react';
import { Shield, Lock } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy - I Love Files',
  description: 'Understand how I Love Files protects your personal data, file privacy, cookies, and Google AdSense policies.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-gray-300 text-xs sm:text-sm leading-relaxed">
      <div className="border-b border-white/10 pb-6 space-y-2">
        <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
          <Shield className="w-7 h-7 text-amber-400" /> Privacy Policy
        </h1>
        <p className="text-xs text-gray-400">Last Updated: August 2026</p>
      </div>

      <div className="space-y-6 glass-card p-6 sm:p-8 rounded-2xl border border-white/10">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">1. Introduction</h2>
          <p>
            At <strong>I Love Files</strong> (accessible from <a href="https://ilovefiles.in" className="text-amber-400 hover:underline">https://ilovefiles.in</a>), one of our main priorities is the privacy of our visitors. This Privacy Policy document outlines the types of information that is collected and recorded by I Love Files and how we use it.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">2. File Handling & Privacy Guarantee</h2>
          <p>
            We respect the privacy and security of your documents and media files above all else:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-gray-400">
            <li><strong>Browser Processing:</strong> Wherever possible, file operations are executed locally within your Web Browser.</li>
            <li><strong>Auto-Deletion:</strong> Files uploaded to our cloud servers for conversion or compression are automatically permanently deleted within 1 hour after processing.</li>
            <li><strong>No Data Retention:</strong> We do not inspect, copy, read, or sell the content of files you process through our service.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">3. Information We Collect</h2>
          <p>
            When you register an account or interact with our platform, we may collect:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-gray-400">
            <li>Account details such as email address and full name (for registered users).</li>
            <li>Payment metadata (transaction IDs, order IDs processed securely via Razorpay). We never store raw credit/debit card information.</li>
            <li>Standard log files including IP addresses, browser types, Internet Service Provider (ISP), date/time stamps, referring pages, and page clicks.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">4. Cookies and Google AdSense Policy</h2>
          <p>
            Like any other website, I Love Files uses "cookies". These cookies store information including visitors' preferences and the pages on the website that the visitor accessed or visited.
          </p>
          <p>
            <strong>Google DoubleClick DART Cookie:</strong> Google is a third-party vendor on our site. It uses cookies, known as DART cookies, to serve ads to our site visitors based upon their visit to ilovefiles.in and other sites on the internet.
          </p>
          <p>
            Visitors may choose to decline the use of DART cookies by visiting the Google Ad and Content Network Privacy Policy at: <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">https://policies.google.com/technologies/ads</a>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">5. Third Party Privacy Policies</h2>
          <p>
            I Love Files's Privacy Policy does not apply to other advertisers or websites. Thus, we advise you to consult the respective Privacy Policies of third-party ad servers (such as Google AdSense) or analytics services for more detailed information.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-white">6. Contact Information</h2>
          <p>
            If you have additional questions or require more information about our Privacy Policy, do not hesitate to contact us at <a href="mailto:support@ilovefiles.in" className="text-amber-400 font-semibold">support@ilovefiles.in</a>.
          </p>
        </section>
      </div>
    </div>
  );
}