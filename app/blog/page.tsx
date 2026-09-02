import React from 'react';
import Link from 'next/link';
import { blogPosts } from '@/lib/blog';
import { Metadata } from 'next';
import { Sparkles, ArrowRight, Clock, Calendar, BookOpen } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Blog & Tutorials',
  description: 'Explore step-by-step guides and tutorials on PDF compression, image resizing, file conversions, and digital asset management on I Love Files.',
  alternates: {
    canonical: '/blog',
  },
  openGraph: {
    title: 'Blog & Tutorials - ILoveFiles',
    description: 'Explore step-by-step guides and tutorials on PDF compression, image resizing, file conversions, and digital asset management on I Love Files.',
    url: 'https://ilovefiles.in/blog',
  },
};

export default function BlogListingPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      
      {/* HEADER SECTION */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" /> Guides & Knowledge Base
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-tight">
          Master Your <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 via-pink-600 to-indigo-600 dark:from-violet-400 dark:via-pink-400 dark:to-indigo-400">Digital Workflows</span>
        </h1>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal leading-relaxed">
          Step-by-step tutorials on PDF compression, image resizing, privacy preservation, and local file conversion techniques.
        </p>
      </div>

      {/* BLOG POSTS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogPosts.map((post) => (
          <article 
            key={post.slug} 
            className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 dark:hover:border-violet-500/50 shadow-sm hover:shadow-md dark:shadow-none transition-all flex flex-col justify-between group"
          >
            <div className="space-y-4">
              {/* CATEGORY & METADATA */}
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-md bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider border border-violet-500/20">
                  {post.category}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{post.readTime}</span>
                </div>
              </div>

              {/* POST TITLE */}
              <h2 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors leading-snug">
                <Link href={`/blog/${post.slug}`} className="focus:outline-none">
                  {post.title}
                </Link>
              </h2>

              {/* POST DESCRIPTION - 15PX FONT SIZE */}
              <p className="text-[15px] font-normal text-gray-600 dark:text-gray-400 line-clamp-3 leading-relaxed">
                {post.description}
              </p>
            </div>

            {/* CARD FOOTER */}
            <div className="pt-6 mt-6 border-t border-gray-100 dark:border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                <Calendar className="w-3.5 h-3.5" />
                <span>{post.date}</span>
              </div>

              <Link 
                href={`/blog/${post.slug}`} 
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-400 group-hover:translate-x-1 transition-transform"
              >
                <span>Read Article</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* CTA BANNER */}
      <div className="text-center p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-violet-500/10 via-pink-500/10 to-indigo-500/10 border border-violet-500/20 space-y-4">
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 mx-auto">
          <BookOpen className="w-5 h-5" />
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
          Ready to put these guides into practice?
        </h3>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 max-w-lg mx-auto font-normal">
          Try our suite of browser-native, zero-upload PDF and Image tools completely free.
        </p>
        <div className="pt-2">
          <Link
            href="/#tools"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-semibold text-xs sm:text-sm hover:opacity-90 transition-all shadow-lg shadow-violet-600/20"
          >
            <span>Explore All Utilities</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

    </div>
  );
}