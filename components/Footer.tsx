import Link from 'next/link';
import { ShieldCheck, Zap, Lock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#060911] mt-20 text-gray-400 text-sm">
      <div className="border-b border-white/5 py-8 bg-violet-950/20">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-3">
            <ShieldCheck className="w-6 h-6 text-violet-400 flex-shrink-0" />
            <div>
              <h4 className="text-white font-semibold">100% Client-Side Privacy</h4>
              <p className="text-xs text-gray-400">Files process inside your browser. No server uploads.</p>
            </div>
          </div>
          <div className="flex items-center justify-center md:justify-start gap-3">
            <Zap className="w-6 h-6 text-pink-400 flex-shrink-0" />
            <div>
              <h4 className="text-white font-semibold">Ultra Fast Speed</h4>
              <p className="text-xs text-gray-400">No waiting time, instant processing & bulk downloads.</p>
            </div>
          </div>
          <div className="flex items-center justify-center md:justify-start gap-3">
            <Lock className="w-6 h-6 text-indigo-400 flex-shrink-0" />
            <div>
              <h4 className="text-white font-semibold">Secure Payment</h4>
              <p className="text-xs text-gray-400">Encrypted Razorpay/Stripe checkout.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p>© 2026 MediaCraft. All rights reserved.</p>
        <div className="flex gap-6 text-xs">
          <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          <Link href="/contact" className="hover:text-white transition-colors">Support</Link>
        </div>
      </div>
    </footer>
  );
}