import Link from 'next/link';
import { ShieldCheck, Zap, Lock, Sparkles, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 dark:border-white/10 bg-slate-950 text-gray-400 mt-20">
      
      {/* TOP FEATURE BANNER */}
      <div className="border-b border-gray-200 dark:border-white/5 py-8 bg-violet-500/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-3 p-3 rounded-2xl bg-white/5 border border-white/5">
            <div className="p-2.5 rounded-xl bg-violet-500/10 text-violet-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm sm:text-base">100% Client-Side Privacy</h4>
              <p className="text-xs sm:text-sm text-gray-400 mt-0.5 font-normal">Files process locally inside your browser.</p>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-start gap-3 p-3 rounded-2xl bg-white/5 border border-white/5">
            <div className="p-2.5 rounded-xl bg-pink-500/10 text-pink-400 shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm sm:text-base">Ultra Fast Speed</h4>
              <p className="text-xs sm:text-sm text-gray-400 mt-0.5 font-normal">Instant processing without server waiting times.</p>
            </div>
          </div>

          <div className="flex items-center justify-center md:justify-start gap-3 p-3 rounded-2xl bg-white/5 border border-white/5">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm sm:text-base">Zero File Uploads</h4>
              <p className="text-xs sm:text-sm text-gray-400 mt-0.5 font-normal">Your data never touches remote servers.</p>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN FOOTER NAVIGATION */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8">
        
        {/* Brand Info */}
        <div className="space-y-4 sm:col-span-2 md:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2 text-xl font-black text-white tracking-tight group">
            <div className="p-1.5 rounded-lg bg-violet-500/10 text-violet-400 group-hover:scale-110 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <span>I Love Files</span>
          </Link>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed font-normal">
            Your privacy-first platform for fast and free online PDF & image utilities. Compress, convert, and organize right in your browser.
          </p>
        </div>

        {/* Popular PDF Tools */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">PDF Tools</h3>
          <ul className="space-y-2 text-xs sm:text-sm font-normal">
            <li><Link href="/tools/pdf-merger" className="hover:text-violet-400 transition-colors">PDF Merger</Link></li>
            <li><Link href="/tools/pdf-splitter" className="hover:text-violet-400 transition-colors">PDF Splitter</Link></li>
            <li><Link href="/tools/pdf-compressor" className="hover:text-violet-400 transition-colors">PDF Compressor</Link></li>
            <li><Link href="/tools/image-to-pdf" className="hover:text-violet-400 transition-colors">Image to PDF</Link></li>
            <li><Link href="/tools/pdf-to-image" className="hover:text-violet-400 transition-colors">PDF to Image</Link></li>
          </ul>
        </div>

        {/* Image Tools */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Image Tools</h3>
          <ul className="space-y-2 text-xs sm:text-sm font-normal">
            <li><Link href="/tools/image-compressor" className="hover:text-violet-400 transition-colors">Smart Compressor</Link></li>
            <li><Link href="/tools/image-converter" className="hover:text-violet-400 transition-colors">Format Converter</Link></li>
            <li><Link href="/tools/image-resizer" className="hover:text-violet-400 transition-colors">Resizer & Cropper</Link></li>
            <li><Link href="/tools/exif-cleaner" className="hover:text-violet-400 transition-colors">EXIF Privacy Cleaner</Link></li>
          </ul>
        </div>

        {/* Company Links */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Company</h3>
          <ul className="space-y-2 text-xs sm:text-sm font-normal">
            <li><Link href="/about" className="hover:text-violet-400 transition-colors">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-violet-400 transition-colors">Contact Us</Link></li>
            <li><Link href="/#tools" className="hover:text-violet-400 transition-colors">All Tools</Link></li>
            <li><Link href="/blog" className="hover:text-violet-400 transition-colors">Blog & News</Link></li>
          </ul>
        </div>

        {/* Legal & Policies */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Legal</h3>
          <ul className="space-y-2 text-xs sm:text-sm font-normal">
            <li><Link href="/privacy-policy" className="hover:text-violet-400 transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-violet-400 transition-colors">Terms of Service</Link></li>
            <li><Link href="/disclaimer" className="hover:text-violet-400 transition-colors">Disclaimer</Link></li>
          </ul>
        </div>

      </div>

      {/* COPYRIGHT & BOTTOM BAR */}
      <div className="border-t border-white/5 py-6 bg-slate-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs sm:text-sm font-normal text-center md:text-left">
          <p>© {new Date().getFullYear()} I Love Files. All rights reserved.</p>
          
          <p className="text-gray-400">
            Developed and maintained by{' '}
            <a
              href="https://technosagar.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-400 font-semibold hover:underline hover:text-violet-300 transition-colors"
            >
              Techno Sagar
            </a>
          </p>

          <p className="flex items-center justify-center gap-1.5 text-gray-500">
            Made with <Heart className="w-4 h-4 text-pink-500 fill-pink-500 inline" /> for fast file workflows
          </p>
        </div>
      </div>

    </footer>
  );
}