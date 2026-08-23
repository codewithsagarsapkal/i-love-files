import Link from 'next/link';
import { ShieldCheck, Zap, Lock, Sparkles, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#060911] mt-20 text-gray-400 text-sm">
      
      {/* TOP FEATURE BANNER */}
      <div className="border-b border-white/5 py-8 bg-amber-500/5">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-3">
            <ShieldCheck className="w-6 h-6 text-amber-400 flex-shrink-0" />
            <div>
              <h4 className="text-white font-semibold text-xs sm:text-sm">100% Client-Side Privacy</h4>
              <p className="text-[11px] text-gray-400">Files process inside your browser for high security.</p>
            </div>
          </div>
          <div className="flex items-center justify-center md:justify-start gap-3">
            <Zap className="w-6 h-6 text-amber-400 flex-shrink-0" />
            <div>
              <h4 className="text-white font-semibold text-xs sm:text-sm">Ultra Fast Speed</h4>
              <p className="text-[11px] text-gray-400">Instant file conversions & bulk downloads without queue.</p>
            </div>
          </div>
          <div className="flex items-center justify-center md:justify-start gap-3">
            <Lock className="w-6 h-6 text-amber-400 flex-shrink-0" />
            <div>
              <h4 className="text-white font-semibold text-xs sm:text-sm">Secure Checkout</h4>
              <p className="text-[11px] text-gray-400">Encrypted payment gateways for Pro memberships.</p>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN FOOTER NAVIGATION */}
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8">
        
        {/* Brand Info */}
        <div className="space-y-3 sm:col-span-2 md:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2 text-lg font-black text-white tracking-tight">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>I Love Files</span>
          </Link>
          <p className="text-xs text-gray-400 leading-relaxed">
            Your all-in-one platform for fast, secure, and free online PDF and media file conversions. Convert, merge, and compress with ease.
          </p>
        </div>

        {/* Popular PDF Tools (SEO Keywords) */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Online PDF Tools</h3>
          <ul className="space-y-2 text-xs">
            <li><Link href="/tools/pdf-to-image" className="hover:text-amber-400 transition-colors">PDF to Image Converter</Link></li>
            <li><Link href="/tools/compress-pdf" className="hover:text-amber-400 transition-colors">Compress PDF Online</Link></li>
            <li><Link href="/tools/merge-pdf" className="hover:text-amber-400 transition-colors">Merge PDF Files</Link></li>
            <li><Link href="/tools/image-to-pdf" className="hover:text-amber-400 transition-colors">JPG / PNG to PDF</Link></li>
            <li><Link href="/tools/split-pdf" className="hover:text-amber-400 transition-colors">Split PDF Pages</Link></li>
          </ul>
        </div>

        {/* Image & Utility Tools (SEO Keywords) */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Image Tools</h3>
          <ul className="space-y-2 text-xs">
            <li><Link href="/tools/image-converter" className="hover:text-amber-400 transition-colors">Image Format Converter</Link></li>
            <li><Link href="/tools/compress-image" className="hover:text-amber-400 transition-colors">Compress Image Size</Link></li>
            <li><Link href="/tools/heic-to-jpg" className="hover:text-amber-400 transition-colors">HEIC to JPG Converter</Link></li>
            <li><Link href="/tools/resize-image" className="hover:text-amber-400 transition-colors">Resize Image Online</Link></li>
          </ul>
        </div>

        {/* Company Links */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Company</h3>
          <ul className="space-y-2 text-xs">
            <li><Link href="/about" className="hover:text-amber-400 transition-colors">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-amber-400 transition-colors">Contact Us</Link></li>
            <li><Link href="/pricing" className="hover:text-amber-400 transition-colors">Pricing Plans</Link></li>
            <li><Link href="/blog" className="hover:text-amber-400 transition-colors">Blogs & Guides</Link></li>
          </ul>
        </div>

        {/* Legal & Mandatory Pages */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Legal & Policies</h3>
          <ul className="space-y-2 text-xs">
            <li><Link href="/privacy-policy" className="hover:text-amber-400 transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-amber-400 transition-colors">Terms & Conditions</Link></li>
            <li><Link href="/disclaimer" className="hover:text-amber-400 transition-colors">Disclaimer</Link></li>
          </ul>
        </div>

      </div>

      {/* COPYRIGHT & BOTTOM BAR */}
      <div className="border-t border-white/5 py-6 bg-black/40">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-center md:text-left">
          <p>© 2026 I Love Files. All rights reserved.</p>
          
          <p className="text-gray-400">
            Developed and maintained by{' '}
            <a
              href="https://technosagar.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 font-semibold hover:underline"
            >
              Techno Sagar
            </a>
          </p>

          <p className="flex items-center justify-center gap-1 text-gray-500">
            Made with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 inline" /> for fast file workflows
          </p>
        </div>
      </div>

    </footer>
  );
}