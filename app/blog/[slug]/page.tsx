import { getPostBySlug, blogPosts } from '@/lib/blog';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Clock, Calendar, User } from 'lucide-react';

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

// 2. Pre-render All Slugs at Build Time (SSG)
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
    <article className="max-w-3xl mx-auto px-4 py-12 space-y-8">
      {/* Schema Script Injection */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Link href="/blog" className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Blog
      </Link>

      <div className="space-y-4">
        <span className="px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold">
          {post.category}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">{post.title}</h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400 pt-2 border-b border-white/10 pb-6">
          <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-violet-400" /> {post.author}</span>
          <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-violet-400" /> {post.date}</span>
          <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-violet-400" /> {post.readTime}</span>
        </div>
      </div>

      {/* HTML Content Render */}
      <div className="prose prose-invert max-w-none text-gray-300 text-sm sm:text-base leading-relaxed space-y-4" dangerouslySetInnerHTML={{ __html: post.content }} />
    </article>
  );
}