import React from 'react';
import { 
  FileText, ShieldCheck, UserCheck, AlertCircle, 
  CreditCard, Lock, RefreshCw, CheckCircle2 
} from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions - ILoveFiles',
  description: 'Read the terms and conditions for using the web tools and conversion services on I Love Files.',
  alternates: {
    canonical: '/terms',
  },
  openGraph: {
    title: 'Terms & Conditions - ILoveFiles',
    description: 'Read the terms and conditions for using the web tools and conversion services on I Love Files.',
    url: 'https://ilovefiles.in/terms',
  },
};

export default function TermsPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      
      {/* HEADER SECTION */}
      <div className="text-center space-y-4 border-b border-gray-200/90 dark:border-white/10 pb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold uppercase tracking-wider">
          <FileText className="w-3.5 h-3.5" /> Legal Agreement
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Terms & Conditions
        </h1>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
          Last Updated: <span className="font-semibold text-gray-900 dark:text-gray-200">August 2026</span>
        </p>
      </div>

      {/* QUICK SUMMARY BOX */}
      <div className="p-6 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-4 text-amber-800 dark:text-amber-200">
        <ShieldCheck className="w-6 h-6 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h3 className="font-bold text-base text-gray-900 dark:text-amber-300">Quick Summary</h3>
          <p className="text-[15px] leading-relaxed font-normal text-gray-700 dark:text-amber-200/90">
            By using I Love Files (<span className="font-semibold">ilovefiles.in</span>), you agree to our usage guidelines. We respect your complete data privacy and process files client-side without storing or stealing your documents.
          </p>
        </div>
      </div>

      {/* MAIN TERMS CONTENT */}
      <div className="space-y-8">
        
        {/* SECTION 1 */}
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm space-y-3 transition-all hover:border-amber-500/30">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <UserCheck className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">1. Agreement to Terms</h2>
          </div>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal pl-11">
            By accessing or using <strong className="text-gray-900 dark:text-gray-200">I Love Files</strong> (<code className="text-xs bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-amber-600 dark:text-amber-400">ilovefiles.in</code>), you agree to be bound by these Terms & Conditions and our Privacy Policy. If you disagree with any part of these terms, you may not access or use our web tools and conversion services.
          </p>
        </div>

        {/* SECTION 2 */}
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm space-y-4 transition-all hover:border-amber-500/30">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <AlertCircle className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">2. Acceptable Use of Services</h2>
          </div>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal pl-11">
            Our platform provides browser-native utilities designed for lawful file conversion, editing, and compression. You agree not to use I Love Files to:
          </p>
          <ul className="space-y-2.5 text-[15px] text-gray-600 dark:text-gray-400 font-normal pl-11">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0 mt-1" />
              <span>Process, convert, or distribute illegal, abusive, malicious, or copyright-infringing content without authorization.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0 mt-1" />
              <span>Attempt to bypass platform limits, reverse-engineer web tools, or disrupt server infrastructure.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0 mt-1" />
              <span>Deploy automated bots, scripts, or scrapers that overload our service availability.</span>
            </li>
          </ul>
        </div>

        {/* SECTION 3 */}
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm space-y-3 transition-all hover:border-amber-500/30">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <CreditCard className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">3. Usage Quotas & Services</h2>
          </div>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal pl-11">
            Free tier users enjoy accessible document and image processing utilities. Any premium tier or extended API services, if enabled, are processed through secure payment gateway partners (e.g., Razorpay). Usage limits are enforced to ensure equitable performance for all users.
          </p>
        </div>

        {/* SECTION 4 */}
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm space-y-3 transition-all hover:border-amber-500/30">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">4. Intellectual Property & Ownership</h2>
          </div>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal pl-11">
            You retain 100% full ownership, rights, and copyright over all files you upload or process using I Love Files. We claim <strong className="text-gray-900 dark:text-gray-200">zero intellectual property rights</strong> over your documents, images, or media assets.
          </p>
        </div>

        {/* SECTION 5 */}
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm space-y-3 transition-all hover:border-amber-500/30">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <AlertCircle className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">5. Termination & Access Restriction</h2>
          </div>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal pl-11">
            We reserve the right to suspend or block access to our services for any user violating these terms, conducting abusive activities, or threatening the operational security of our systems without prior notice.
          </p>
        </div>

        {/* SECTION 6 */}
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm space-y-3 transition-all hover:border-amber-500/30">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <RefreshCw className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">6. Updates to These Terms</h2>
          </div>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal pl-11">
            We reserve the right to modify or update these Terms & Conditions at any time. Continued usage of <strong className="text-gray-900 dark:text-gray-200">ilovefiles.in</strong> following updates implies full acceptance of the revised terms.
          </p>
        </div>

      </div>

    </div>
  );
}