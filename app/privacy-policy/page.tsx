import React from 'react';
import { Shield, Lock, EyeOff, Cookie, ExternalLink, Mail, CheckCircle2 } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy - I Love Files',
  description: 'Understand how I Love Files protects your personal data, file privacy, cookies, and Google AdSense policies.',
  alternates: {
    canonical: '/privacy-policy',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 text-gray-600 dark:text-gray-400">
      
      {/* HEADER SECTION */}
      <div className="border-b border-gray-200 dark:border-white/10 pb-6 space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold uppercase tracking-wider">
          <Shield className="w-3.5 h-3.5" /> Security & Transparency
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
          Privacy Policy
        </h1>
        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
          Last Updated: August 2026
        </p>
      </div>

      {/* QUICK HIGHLIGHT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-1">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
            <Lock className="w-4 h-4" /> 100% Client-Side
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Files process inside local browser memory.</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-1">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
            <EyeOff className="w-4 h-4" /> Zero Storage
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Files are never inspected, copied, or sold.</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-1">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-sm">
            <Cookie className="w-4 h-4" /> Ad Standards
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Fully compliant with Google AdSense rules.</p>
        </div>
      </div>

      {/* POLICY CONTENT MAIN CONTAINER */}
      <div className="space-y-8 bg-white dark:bg-white/[0.03] p-6 sm:p-10 rounded-3xl border border-gray-200/90 dark:border-white/5 shadow-sm">
        
        {/* SECTION 1 */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            1. Introduction
          </h2>
          <p className="text-[15px] leading-relaxed font-normal">
            At <strong className="text-gray-900 dark:text-white">I Love Files</strong> (accessible from <a href="https://ilovefiles.in" className="text-amber-600 dark:text-amber-400 hover:underline font-medium">https://ilovefiles.in</a>), one of our main priorities is the privacy of our visitors. This Privacy Policy document outlines the types of information that is collected and recorded by I Love Files and how we use it.
          </p>
        </section>

        {/* SECTION 2 */}
        <section className="space-y-3 pt-4 border-t border-gray-100 dark:border-white/5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            2. File Handling & Privacy Guarantee
          </h2>
          <p className="text-[15px] leading-relaxed font-normal">
            We respect the privacy and security of your documents and media files above all else:
          </p>
          <ul className="space-y-2.5 pt-1 text-[15px] font-normal">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
              <span><strong className="text-gray-900 dark:text-white">Browser Processing:</strong> Wherever possible, file operations are executed locally within your Web Browser using WebAssembly technology.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
              <span><strong className="text-gray-900 dark:text-white">Auto-Deletion:</strong> Files uploaded to our server for heavy conversions are automatically permanently deleted within 1 hour after processing.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
              <span><strong className="text-gray-900 dark:text-white">No Data Retention:</strong> We do not inspect, copy, read, or sell the content of files you process through our service.</span>
            </li>
          </ul>
        </section>

        {/* SECTION 3 */}
        <section className="space-y-3 pt-4 border-t border-gray-100 dark:border-white/5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            3. Information We Collect
          </h2>
          <p className="text-[15px] leading-relaxed font-normal">
            When you register an account or interact with our platform, we may collect minimal data to maintain operational integrity:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-[15px] font-normal">
            <li><strong className="text-gray-900 dark:text-white">Account Information:</strong> Account details such as email address and full name (for registered users).</li>
            <li><strong className="text-gray-900 dark:text-white">Payment Metadata:</strong> Transaction IDs and order IDs processed securely via Razorpay. We never store raw credit/debit card information.</li>
            <li><strong className="text-gray-900 dark:text-white">Standard Server Logs:</strong> IP addresses, browser types, Internet Service Provider (ISP), date/time stamps, referring pages, and click metrics for diagnostics.</li>
          </ul>
        </section>

        {/* SECTION 4 */}
        <section className="space-y-3 pt-4 border-t border-gray-100 dark:border-white/5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            4. Cookies and Google AdSense Policy
          </h2>
          <p className="text-[15px] leading-relaxed font-normal">
            Like any other website, I Love Files uses "cookies". These cookies store information including visitors' preferences and the pages on the website that the visitor accessed or visited to optimize user experience.
          </p>
          <div className="p-4.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 text-[15px] leading-relaxed space-y-2 font-normal">
            <p>
              <strong className="font-bold">Google DoubleClick DART Cookie:</strong> Google is a third-party vendor on our site. It uses cookies, known as DART cookies, to serve ads to our site visitors based upon their visit to ilovefiles.in and other sites on the internet.
            </p>
            <p className="pt-1">
              Visitors may choose to decline the use of DART cookies by visiting the Google Ad and Content Network Privacy Policy at:
            </p>
            <a 
              href="https://policies.google.com/technologies/ads" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="inline-flex items-center gap-1.5 font-semibold underline hover:opacity-80 text-amber-700 dark:text-amber-300"
            >
              <span>Google Ad Privacy Settings</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* SECTION 5 */}
        <section className="space-y-3 pt-4 border-t border-gray-100 dark:border-white/5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            5. Third Party Privacy Policies
          </h2>
          <p className="text-[15px] leading-relaxed font-normal">
            I Love Files's Privacy Policy does not apply to other advertisers or websites. Thus, we advise you to consult the respective Privacy Policies of third-party ad servers (such as Google AdSense) or analytics services for more detailed information regarding their practices.
          </p>
        </section>

        {/* SECTION 6 */}
        <section className="space-y-3 pt-4 border-t border-gray-100 dark:border-white/5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            6. Contact Information
          </h2>
          <p className="text-[15px] leading-relaxed font-normal">
            If you have additional questions or require more information about our Privacy Policy, do not hesitate to reach out to us:
          </p>
          <div className="pt-1">
            <a 
              href="mailto:support@ilovefiles.in" 
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-semibold text-[15px] hover:bg-amber-500/20 transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>support@ilovefiles.in</span>
            </a>
          </div>
        </section>

      </div>
    </div>
  );
}