import React from 'react';
import { AlertTriangle, ShieldAlert, FileX, Info, ExternalLink, CheckCircle2 } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Disclaimer - I Love Files',
  description: 'Read the official disclaimer regarding file processing, tool accuracy, and external link usage on I Love Files.',
  alternates: {
    canonical: '/disclaimer',
  },
  openGraph: {
    title: 'Disclaimer - ILoveFiles',
    description: 'Read the official disclaimer regarding file processing, tool accuracy, and external link usage on I Love Files.',
    url: 'https://ilovefiles.in/disclaimer',
  },
};

export default function DisclaimerPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      
      {/* HEADER SECTION */}
      <div className="border-b border-gray-200 dark:border-white/10 pb-8 space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold uppercase tracking-wider">
          <AlertTriangle className="w-3.5 h-3.5" /> Legal Information
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
          Website Disclaimer
        </h1>
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
          Last Updated: August 2026 • Please read carefully before using our platform
        </p>
      </div>

      {/* QUICK HIGHLIGHT BANNER */}
      <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex gap-4 items-start text-amber-900 dark:text-amber-200">
        <ShieldAlert className="w-6 h-6 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="text-[15px] leading-relaxed font-normal">
          By accessing and using <strong>I Love Files</strong> (<span className="underline">ilovefiles.in</span>), you acknowledge and agree to the terms outlined in this disclaimer. All web tools are provided for general utility purposes without warranties of any kind.
        </p>
      </div>

      {/* MAIN DISCLAIMER CONTENT CARDS */}
      <div className="space-y-6">
        
        {/* SECTION 1 */}
        <section className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm space-y-3">
          <div className="flex items-center gap-3 text-gray-900 dark:text-white font-bold text-lg">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Info className="w-5 h-5" />
            </div>
            <h2>1. General Information Purpose</h2>
          </div>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal pl-11">
            The web applications, tools, and information provided on <strong>I Love Files</strong> are offered on an <strong className="text-gray-900 dark:text-white">"AS IS"</strong> and <strong className="text-gray-900 dark:text-white">"AS AVAILABLE"</strong> basis. While we strive to maintain high fidelity, fast processing speeds, and maximum precision in image and PDF conversions, we make no explicit or implicit representations regarding complete accuracy or reliability for legal/official filings.
          </p>
        </section>

        {/* SECTION 2 */}
        <section className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm space-y-3">
          <div className="flex items-center gap-3 text-gray-900 dark:text-white font-bold text-lg">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <FileX className="w-5 h-5" />
            </div>
            <h2>2. No Cloud Backup & Local File Safety</h2>
          </div>
          <div className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal space-y-3 pl-11">
            <p>
              I Love Files is a browser-centric processing tool suite and <strong>NOT a cloud storage or file recovery service</strong>. Because files are processed directly within your local browser runtime (or automatically purged from temporary buffers), we do not maintain long-term backups.
            </p>
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/5 text-gray-700 dark:text-gray-300 flex items-center gap-2 font-medium text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              <span>Always maintain local copies of your original document files before conversion.</span>
            </div>
          </div>
        </section>

        {/* SECTION 3 */}
        <section className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm space-y-3">
          <div className="flex items-center gap-3 text-gray-900 dark:text-white font-bold text-lg">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h2>3. Limitation of Liability</h2>
          </div>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal pl-11">
            Under no circumstances shall I Love Files, its owners, operators, or developers be held liable for any data loss, file corruption, software interruption, system failure, or consequential damages resulting from the use or inability to use our tools, scripts, or WebAssembly routines.
          </p>
        </section>

        {/* SECTION 4 */}
        <section className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm space-y-3">
          <div className="flex items-center gap-3 text-gray-900 dark:text-white font-bold text-lg">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <ExternalLink className="w-5 h-5" />
            </div>
            <h2>4. Third-Party Links & Advertisements</h2>
          </div>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal pl-11">
            Our platform may display third-party advertisements (such as Google AdSense) or external links to partner services. We do not control, guarantee, or take responsibility for the privacy practices, content quality, or safety of external websites linked from our pages.
          </p>
        </section>

      </div>

      {/* FOOTER CALLOUT */}
      <div className="text-center p-6 rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 border border-amber-500/20">
        <p className="text-[15px] text-gray-600 dark:text-gray-300 font-normal">
          Have questions regarding our policies or file processing mechanics? Visit our{' '}
          <a href="/about" className="font-semibold text-amber-600 dark:text-amber-400 hover:underline">About Page</a> or contact support.
        </p>
      </div>

    </div>
  );
}