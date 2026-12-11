import { getPostBySlug, blogPosts } from '@/lib/blog';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Clock, Calendar, User, Share2, Tag, BookOpen, ShieldCheck } from 'lucide-react';

interface Props {
  params: Promise<{ slug: string }>;
}

// 1. Dynamic SEO Metadata Generation
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) return { title: 'Post Not Found' };

  return {
    title: `${post.title} | ILoveFiles Blog`,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
      authors: [post.author],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
    },
  };
}

// 2. Pre-render All Slugs at Build Time (SSG). Unknown slugs 404 (required for static export).
export const dynamicParams = false;

export async function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) notFound();

  // Google Schema Markup (BlogPosting JSON-LD)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    author: { '@type': 'Person', name: post.author },
    datePublished: post.date,
  };

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      {/* Schema Script Injection */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Navigation & Header Controls */}
      <div className="flex items-center justify-between">
        <Link 
          href="/blog" 
          className="inline-flex items-center gap-2 text-[15px] font-medium text-gray-600 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
          <ShieldCheck className="w-3.5 h-3.5" /> Verified Guide
        </span>
      </div>

      {/* Post Header Card */}
      <header className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 text-xs font-semibold tracking-wide uppercase flex items-center gap-1.5">
            <Tag className="w-3 h-3" />
            {post.category}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" /> Article
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 dark:text-white leading-tight tracking-tight">
          {post.title}
        </h1>

        <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
          {post.description}
        </p>

        {/* Metadata Bar */}
        <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-[15px] text-gray-600 dark:text-gray-400 pt-4 border-t border-gray-100 dark:border-white/5 font-normal">
          <span className="flex items-center gap-2">
            <User className="w-4 h-4 text-violet-600 dark:text-violet-400" /> 
            <strong className="font-semibold text-gray-900 dark:text-white">{post.author}</strong>
          </span>
          <span className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-violet-600 dark:text-violet-400" /> 
            {post.date}
          </span>
          <span className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-violet-600 dark:text-violet-400" /> 
            {post.readTime}
          </span>
        </div>
      </header>

      {/* Article Content Container */}
      <div className="p-6 sm:p-10 rounded-3xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm">
        <div 
          className="prose dark:prose-invert max-w-none 
            text-gray-700 dark:text-gray-300 
            text-[15px] leading-relaxed 
            prose-headings:text-gray-900 dark:prose-headings:text-white 
            prose-headings:font-bold prose-headings:tracking-tight
            prose-p:text-[15px] prose-p:leading-relaxed prose-p:font-normal
            prose-li:text-[15px] prose-li:font-normal
            prose-a:text-violet-600 dark:prose-a:text-violet-400 prose-a:no-underline hover:prose-a:underline
            prose-strong:text-gray-900 dark:prose-strong:text-white
            prose-code:text-violet-600 dark:prose-code:text-violet-300 prose-code:bg-violet-50 dark:prose-code:bg-violet-500/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none
            space-y-5" 
          dangerouslySetInnerHTML={{ __html: post.content }} 
        />
      </div>

      {/* Author & CTA Section */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-violet-500/10 via-pink-500/10 to-violet-500/10 border border-violet-500/20 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Written by {post.author}</h3>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
            Covering modern web tools, privacy workflows, and document utility guides.
          </p>
        </div>
        <Link
          href="/"
          className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm transition-all shadow-md flex-shrink-0"
        >
          Try ILoveFiles Tools
        </Link>
      </div>
    </article>
  );
}