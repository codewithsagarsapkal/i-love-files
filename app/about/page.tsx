import React from 'react';
import Link from 'next/link';
import { 
  Sparkles, ShieldCheck, Zap, Lock, ArrowRight, CheckCircle2, 
  UserRound, FileText, ImageIcon
} from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'I Love Files is a free set of PDF, image and video tools built by Sagar, a web developer from Navi Mumbai, so that anyone can use everyday file tools without paying or signing up.',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About Us',
    description: 'I Love Files is a free set of PDF, image and video tools built by Sagar, a web developer from Navi Mumbai, so that anyone can use everyday file tools without paying or signing up.',
    url: 'https://ilovefiles.in/about',
  },
};

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* HERO SECTION */}
      <section className="text-center space-y-5 max-w-3xl mx-auto pt-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-xs sm:text-sm text-violet-600 dark:text-violet-300 border border-violet-500/30">
          <Sparkles className="w-4 h-4 text-violet-500 dark:text-violet-400" />
          <span>About I Love Files</span>
        </div>
        
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-tight">
          Free File Tools <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-pink-600 to-indigo-600 dark:from-violet-400 dark:via-pink-400 dark:to-indigo-400">for Everyone</span>
        </h1>
        
        <p className="text-[16px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
          I Love Files (<span className="font-semibold text-gray-900 dark:text-white">ilovefiles.in</span>) is a free collection of PDF, image and video tools. You can merge, split, compress and convert files without creating an account, paying, or getting a watermark on the result.
        </p>
      </section>

      {/* STATS HIGHLIGHT BAR */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm">
        <div className="text-center space-y-1">
          <p className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">100%</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Free & Unlimited</p>
        </div>
        <div className="text-center space-y-1 border-l border-gray-100 dark:border-white/5">
          <p className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">0</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Files Kept on Our Side</p>
        </div>
        <div className="text-center space-y-1 border-l border-gray-100 dark:border-white/5">
          <p className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">25</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Free Tools</p>
        </div>
        <div className="text-center space-y-1 border-l border-gray-100 dark:border-white/5">
          <p className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">No</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Sign-up Needed</p>
        </div>
      </div>

      {/* THREE CORE PILLARS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 dark:hover:border-violet-500/50 shadow-sm hover:shadow-md transition-all space-y-3.5">
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400">
            <Zap className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Runs in Your Browser</h3>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Most tools use WebAssembly to do the work on your own device, so there is no upload wait and your file stays with you.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 dark:hover:border-violet-500/50 shadow-sm hover:shadow-md transition-all space-y-3.5">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Nothing Is Kept</h3>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            A few tools (Word to PDF, Excel to PDF, Webpage to Image) need a server. Those files are deleted as soon as the result is sent back. We never sell or keep your files.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 dark:hover:border-violet-500/50 shadow-sm hover:shadow-md transition-all space-y-3.5">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Watermark</h3>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Your result is downloaded exactly as it was made, with no logo or watermark added, ready for a form, an email or printing.
          </p>
        </div>
      </div>

      {/* DETAILED MISSION & STORY SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2">
        <div className="lg:col-span-7 space-y-5 p-8 rounded-3xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
            <UserRound className="w-4 h-4" /> Who Runs This Site
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Hi, I'm Sagar
          </h2>
          <div className="text-[15px] text-gray-600 dark:text-gray-400 space-y-4 leading-relaxed font-normal">
            <p>
              I am a web developer based in <strong className="text-gray-900 dark:text-white">Navi Mumbai, India</strong>, and I build and run <strong className="text-gray-900 dark:text-white">I Love Files</strong> myself.
            </p>
            <p>
              I made this site with one simple idea: <strong className="text-gray-900 dark:text-white">anyone should be able to use file tools for free</strong>. Students filling exam forms, people applying for jobs, shop owners sending invoices: everyone needs to merge a PDF, shrink a photo or convert a document now and then. Many sites ask you to pay, sign up, or wait in a queue for that. Here you do not.
            </p>
            <p>
              The site is kept free by the ads you see on its pages. If a tool does not work for your file, or you would like a new tool, please tell me through the <Link href="/contact" className="text-violet-600 dark:text-violet-400 font-medium hover:underline">contact page</Link>. I read every message.
            </p>
          </div>
          
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-medium text-gray-700 dark:text-gray-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> No Software Installation Needed
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> Works on Phone and Laptop
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> No Account or Sign-up
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> Clean & Simple Interface
            </div>
          </div>
        </div>

        {/* VISUAL FEATURE CARDS */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl bg-gradient-to-br from-violet-500/10 via-transparent to-pink-500/5 border border-violet-500/20 space-y-3">
            <div className="flex items-center gap-3 text-violet-600 dark:text-violet-400 font-bold text-base">
              <FileText className="w-5 h-5" /> Comprehensive PDF Suite
            </div>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Easily convert PDF to image, merge multiple files into one document, split specific pages, reduce document file size, or encrypt files with passwords.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-500/10 via-transparent to-blue-500/5 border border-blue-500/20 space-y-3">
            <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400 font-bold text-base">
              <ImageIcon className="w-5 h-5" /> Smart Image Processing
            </div>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Convert between PNG, JPG and WEBP, compress or resize photos to a size in KB, remove backgrounds, and strip hidden EXIF data such as location.
            </p>
          </div>
        </div>
      </div>

      {/* HOW IT WORKS - 3 STEP WORKFLOW */}
      <div className="space-y-8 text-center pt-4">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">How It Works</h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Convert and optimize files in 3 simple steps</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 dark:hover:border-violet-500/50 shadow-sm transition-all space-y-3 relative">
            <span className="w-8 h-8 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 flex items-center justify-center text-sm font-bold mx-auto">1</span>
            <h3 className="font-bold text-gray-900 dark:text-white">Select Your Tool</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">Choose from our dedicated suite of PDF conversion, compression, or image editing tools.</p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 dark:hover:border-violet-500/50 shadow-sm transition-all space-y-3 relative">
            <span className="w-8 h-8 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 flex items-center justify-center text-sm font-bold mx-auto">2</span>
            <h3 className="font-bold text-gray-900 dark:text-white">Drag & Drop File</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">Drop your document, image or video and choose your settings. Most tools work right in your browser.</p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 dark:hover:border-violet-500/50 shadow-sm transition-all space-y-3 relative">
            <span className="w-8 h-8 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 flex items-center justify-center text-sm font-bold mx-auto">3</span>
            <h3 className="font-bold text-gray-900 dark:text-white">Download Result</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">Download your clean, high-quality output file directly to your device.</p>
          </div>
        </div>
      </div>

      {/* CALL TO ACTION BANNER */}
      <div className="text-center p-8 sm:p-12 rounded-3xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm space-y-5">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
          Pick a Tool and Get Started
        </h2>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 max-w-xl mx-auto leading-relaxed font-normal">
          No sign-up, no fees and no watermark. Every tool is free for everyone.
        </p>
        <div className="pt-2">
          <Link
            href="/#tools"
            className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-semibold hover:opacity-90 transition-all shadow-lg shadow-violet-600/30"
          >
            <span>Explore All Tools</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

    </div>
  );
}