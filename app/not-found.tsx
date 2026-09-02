'use client';

import React from 'react';
import Link from 'next/link';
import { Home, Sparkles, FileQuestion, ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* HERO SECTION */}
      <section className="text-center space-y-5 max-w-3xl mx-auto pt-4">
        
        {/* TOP BADGE */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-xs sm:text-sm text-violet-600 dark:text-violet-300 border border-violet-500/30">
          <Sparkles className="w-4 h-4 text-violet-500 dark:text-violet-400" />
          <span>Error 404 • Page Not Found</span>
        </div>

        {/* 404 & HEADING (36px) */}
        <div className="space-y-1">
          <h1 className="text-7xl sm:text-8xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-pink-600 to-indigo-600 dark:from-violet-400 dark:via-pink-400 dark:to-indigo-400 leading-none">
            404
          </h1>
          <h2 className="text-[36px] font-extrabold text-gray-900 dark:text-white leading-tight pt-2">
            Lost in Space? Page Unavailable
          </h2>
        </div>

        {/* DESCRIPTION (16px) */}
        <p className="text-[16px] text-gray-600 dark:text-gray-400 max-w-2xl mx-auto font-normal leading-relaxed">
          The link you followed might be broken, or the page may have been removed during our platform updates.
        </p>

        {/* ACTION BUTTON */}
        <div className="flex justify-center pt-3">
          <Link
            href="/"
            className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-semibold hover:opacity-90 transition-all shadow-lg shadow-violet-600/30 flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </section>

      {/* QUICK SUGGESTIONS CONTAINER (Matching page.tsx Shadow & Styles) */}
      <section className="pt-8 border-t border-gray-200 dark:border-white/10 max-w-4xl mx-auto">
        <div className="p-8 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 dark:hover:border-violet-500/50 shadow-sm hover:shadow-md dark:shadow-none transition-all text-center space-y-5">
          
          <div className="p-3 w-fit rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 mx-auto">
            <FileQuestion className="w-6 h-6" />
          </div>
          
          <div className="space-y-2">
            {/* HEADING (22px) */}
            <h3 className="text-[22px] font-bold text-gray-900 dark:text-white">
              Looking for our browser tools?
            </h3>
            {/* SUBTEXT (15px) */}
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
              You can access all our free image compression and PDF utilities directly from the homepage.
            </p>
          </div>

          {/* LINK (16px) */}
          <div className="flex justify-center pt-1">
            <Link
              href="/#tools"
              className="text-[16px] font-semibold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1.5 transition-all"
            >
              <span>Explore All Tools</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </section>

    </div>
  );
}