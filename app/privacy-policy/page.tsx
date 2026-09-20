import React from 'react';
import { Shield, Lock, EyeOff, Cookie, ExternalLink, Mail, CheckCircle2 } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Understand how I Love Files protects your privacy with 100% client-side file processing, zero server storage, and Google AdSense compliance.',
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
          Last Updated: September 2026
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
          <p className="text-xs text-gray-500 dark:text-gray-400">Files are never uploaded, saved, or sold.</p>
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
            At <strong className="text-gray-900 dark:text-white">I Love Files</strong> (accessible from <a href="https://ilovefiles.in" className="text-amber-600 dark:text-amber-400 hover:underline font-medium">https://ilovefiles.in</a>), our primary commitment is protecting the privacy of our visitors. As a 100% free web-based utility platform, we ensure that your files, media, and personal data remain strictly confidential and under your direct control.
          </p>
        </section>

        {/* SECTION 2 */}
        <section className="space-y-3 pt-4 border-t border-gray-100 dark:border-white/5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            2. File Handling & Zero-Upload Guarantee
          </h2>
          <p className="text-[15px] leading-relaxed font-normal">
            We prioritize the absolute security of your documents, images, and media files through a privacy-first engineering architecture:
          </p>
          <ul className="space-y-2.5 pt-1 text-[15px] font-normal">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
              <span><strong className="text-gray-900 dark:text-white">Browser Processing:</strong> All file conversions, compression, and editing occur locally within your Web Browser using JavaScript and WebAssembly technologies.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
              <span><strong className="text-gray-900 dark:text-white">No Cloud Uploads:</strong> Your files are never uploaded to, stored on, or transmitted across any remote server or cloud storage infrastructure.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
              <span><strong className="text-gray-900 dark:text-white">Zero Data Retention:</strong> Because no file data reaches our servers, we cannot inspect, read, copy, or retain any of your processed files.</span>
            </li>
          </ul>
        </section>

        {/* SECTION 3 */}
        <section className="space-y-3 pt-4 border-t border-gray-100 dark:border-white/5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            3. Information We Collect
          </h2>
          <p className="text-[15px] leading-relaxed font-normal">
            Since I Love Files operates as a completely free platform without user accounts or paid subscriptions, we collect minimal operational data:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-[15px] font-normal">
            <li><strong className="text-gray-900 dark:text-white">No Registration Required:</strong> We do not require account creation, logins, names, or email addresses to access or use any tool on our site.</li>
            <li><strong className="text-gray-900 dark:text-white">No Financial Data:</strong> All features are 100% free forever. We do not process payments or collect credit card/banking information.</li>
            <li><strong className="text-gray-900 dark:text-white">Standard Server Logs:</strong> Web servers automatically collect non-personally identifiable diagnostic information (such as IP addresses, browser types, referring pages, and timestamp metrics) strictly for performance, security, and abuse prevention.</li>
          </ul>
        </section>

        {/* SECTION 4 */}
        <section className="space-y-3 pt-4 border-t border-gray-100 dark:border-white/5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            4. Cookies and Google AdSense Policy
          </h2>
          <p className="text-[15px] leading-relaxed font-normal">
            I Love Files uses standard "cookies" to deliver optimal site performance and to support our free operations through third-party advertising partners like Google AdSense.
          </p>
          <div className="p-4.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 text-[15px] leading-relaxed space-y-2 font-normal">
            <p>
              <strong className="font-bold">Google DoubleClick DART Cookie:</strong> Google is a third-party advertising vendor on our site. It uses cookies (such as DART cookies) to serve ads to our site visitors based on their visits to ilovefiles.in and other websites on the internet.
            </p>
            <p className="pt-1">
              Visitors can choose to decline or opt out of personalized advertising by visiting Google's Ad & Content Network Privacy Policy:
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
            I Love Files's Privacy Policy does not apply to other advertisers or external websites. We advise you to consult the respective Privacy Policies of third-party ad servers (such as Google AdSense) or analytics services for more detailed information regarding their practices.
          </p>
        </section>

        {/* SECTION 6 */}
        <section className="space-y-3 pt-4 border-t border-gray-100 dark:border-white/5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            6. Contact Information
          </h2>
          <p className="text-[15px] leading-relaxed font-normal">
            If you have additional questions, feedback, or require more details about our Privacy Policy, do not hesitate to reach out:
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