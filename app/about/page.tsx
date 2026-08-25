import React from 'react';
import Link from 'next/link';
import { Sparkles, ShieldCheck, Zap, Lock, ArrowRight } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn more about I Love Files, your all-in-one platform for fast, secure, and free online PDF and media file conversions.',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About Us - ILoveFiles',
    description: 'Learn more about I Love Files, your all-in-one platform for fast, secure, and free online PDF and media file conversions.',
    url: 'https://ilovefiles.in/about',
  },
};

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" /> About I Love Files
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          Simplifying File Management For <span className="text-amber-400">Everyone</span>
        </h1>
        <p className="text-gray-400 text-sm sm:text-base max-w-2xl mx-auto">
          I Love Files (`ilovefiles.in`) is built to provide fast, secure, and accessible file conversion and editing tools without the need for complex software installation.
        </p>
      </div>

      {/* Mission Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Zap className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Lightning Fast</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Our optimized cloud engine and browser-side processing ensure your documents and media files convert in seconds.
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">100% Secure & Private</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Your privacy is our highest priority. All uploaded files are automatically purged from servers after processing.
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">No Watermarks</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Get clean, professional-quality documents without intrusive watermarks or restrictive limitations on output files.
          </p>
        </div>
      </div>

      {/* Story Section */}
      <div className="glass-card p-8 rounded-3xl border border-white/10 space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <span>Our Goal & Vision</span>
        </h2>
        <div className="text-xs sm:text-sm text-gray-300 space-y-3 leading-relaxed">
          <p>
            Managing PDFs, image formats, and media shouldn't require expensive subscriptions or heavy software downloads. At <strong>I Love Files</strong>, we envisioned a single online destination where students, freelancers, professionals, and business owners could convert, merge, compress, and edit files effortlessly.
          </p>
          <p>
            Whether you need to convert a PDF into image files, reduce document file sizes for job applications, or organize digital assets, I Love Files offers an intuitive interface engineered for speed and reliability.
          </p>
        </div>
      </div>

      {/* CTA Section */}
      <div className="text-center p-8 rounded-3xl bg-gradient-to-r from-amber-600/20 via-orange-600/20 to-amber-600/20 border border-amber-500/30 space-y-4">
        <h3 className="text-lg font-bold text-white">Ready to convert your files?</h3>
        <p className="text-xs text-gray-300">Explore our suite of web utilities today.</p>
        <Link
          href="/#tools"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-amber-500/20"
        >
          <span>Explore All Tools</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}