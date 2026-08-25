import Link from 'next/link';
import { blogPosts } from '@/lib/blog';
import { Metadata } from 'next';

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
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-8">
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">ILoveFiles Guides & Tutorials</h1>
        <p className="text-sm text-gray-400">Master PDF compression, image resizing, and file management.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogPosts.map((post) => (
          <article key={post.slug} className="glass-card p-6 rounded-2xl border border-white/10 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <span className="px-2.5 py-1 rounded-md bg-violet-500/10 text-violet-400 text-[11px] font-bold">
                {post.category}
              </span>
              <h2 className="text-lg font-bold text-white hover:text-violet-300 transition-colors">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="text-xs text-gray-400 line-clamp-3">{post.description}</p>
            </div>

            <div className="flex items-center justify-between text-[11px] text-gray-500 border-t border-white/5 pt-3">
              <span>{post.date}</span>
              <span>{post.readTime}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}