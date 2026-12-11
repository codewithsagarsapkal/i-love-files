'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Mail, Send, Sparkles, CheckCircle2, AlertCircle, 
  Loader2, ShieldCheck, Clock, MessageSquare, HelpCircle, 
  ArrowRight, Bug
} from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '', // honeypot: hidden from people, bots fill it
  });

  const [status, setStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    message: string;
  }>({
    type: 'idle',
    message: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: 'loading', message: '' });

    try {
      const res = await fetch('/api/contact.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setStatus({
          type: 'success',
          message: 'Your message has been sent successfully! Our team will review it and reply soon.',
        });
        setFormData({ name: '', email: '', subject: '', message: '', website: '' });
      } else {
        setStatus({
          type: 'error',
          message: data.error || 'Failed to send your message. Please try again.',
        });
      }
    } catch (error) {
      setStatus({
        type: 'error',
        message: 'Something went wrong. Please check your internet connection and try again.',
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* HEADER SECTION */}
      <div className="text-center space-y-5 max-w-3xl mx-auto pt-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-xs sm:text-sm text-violet-600 dark:text-violet-300 border border-violet-500/30">
          <Sparkles className="w-4 h-4 text-violet-500 dark:text-violet-400" />
          <span>We are here to help</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-tight">
          Get in Touch with <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 via-pink-600 to-indigo-600 dark:from-violet-400 dark:via-pink-400 dark:to-indigo-400">I Love Files</span>
        </h1>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal max-w-2xl mx-auto">
          Have a question about our browser tools, found a bug, or want to suggest a new file conversion feature? Drop us a message below and we’ll respond as soon as possible.
        </p>
      </div>

      {/* QUICK HELP CATEGORIES */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm hover:shadow-md dark:shadow-none transition-all space-y-3">
          <div className="p-3 w-fit rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">General Support</h3>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Need help using any of our PDF or image compression tools? Reach out to us directly.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm hover:shadow-md dark:shadow-none transition-all space-y-3">
          <div className="p-3 w-fit rounded-xl bg-pink-500/10 text-pink-600 dark:text-pink-400">
            <Bug className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Bug Report</h3>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Facing an issue with a specific file format? Share the details so we can fix it quickly.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm hover:shadow-md dark:shadow-none transition-all space-y-3">
          <div className="p-3 w-fit rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Feature Request</h3>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Want us to build a new utility tool? Let us know what functionality you need.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
        
        {/* CONTACT INFORMATION SIDEBAR */}
        <div className="space-y-6 lg:col-span-4">
          <div className="p-8 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm hover:shadow-md dark:shadow-none transition-all space-y-6">
            <h2 className="text-[22px] font-bold text-gray-900 dark:text-white">Contact Information</h2>
            
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex-shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Support Email</h3>
                <a href="mailto:support@ilovefiles.in" className="text-[15px] font-medium text-gray-900 dark:text-white hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                  support@ilovefiles.in
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex-shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Estimated Response Time</h3>
                <p className="text-[15px] font-medium text-gray-900 dark:text-white">Within 24 Hours</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Privacy Guaranteed</h3>
                <p className="text-[15px] font-medium text-gray-600 dark:text-gray-400 leading-relaxed">
                  Your email and submitted message remain 100% private and confidential.
                </p>
              </div>
            </div>
          </div>

          {/* HELPFUL FAQ CALLOUT CARD */}
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-violet-500/30 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400 font-bold text-sm">
              <HelpCircle className="w-4 h-4" /> Looking for instant answers?
            </div>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Check our About section to learn how our browser-side WASM processing works offline without uploading files.
            </p>
            <Link href="/about" className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline pt-1">
              <span>Read About Privacy & Tech</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* CONTACT FORM */}
        <div className="lg:col-span-8 p-8 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm hover:shadow-md dark:shadow-none transition-all space-y-6">
          <div>
            <h2 className="text-[22px] font-bold text-gray-900 dark:text-white">Send Us a Direct Message</h2>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Fill out the form below and we will respond directly to your email.
            </p>
          </div>

          {/* SUCCESS / ERROR ALERTS */}
          {status.type === 'success' && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-3 text-emerald-600 dark:text-emerald-400 text-sm">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span className="text-[15px] leading-relaxed">{status.message}</span>
            </div>
          )}

          {status.type === 'error' && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-3 text-rose-600 dark:text-rose-400 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span className="text-[15px] leading-relaxed">{status.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Honeypot field for spam bots; hidden from people and screen readers */}
            <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
              <label htmlFor="website">Leave this field empty</label>
              <input type="text" id="website" name="website" tabIndex={-1} autoComplete="off" value={formData.website} onChange={handleChange} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              
              {/* NAME INPUT */}
              <div>
                <label htmlFor="name" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                  Your Name <span className="text-violet-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
                />
              </div>

              {/* EMAIL INPUT */}
              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                  Email Address <span className="text-violet-500">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
                />
              </div>
            </div>

            {/* SUBJECT INPUT */}
            <div>
              <label htmlFor="subject" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                Subject
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="e.g., Bug report, Feature request, Feedback"
                className="w-full px-4 py-3 bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors"
              />
            </div>

            {/* MESSAGE TEXTAREA */}
            <div>
              <label htmlFor="message" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                Message <span className="text-violet-500">*</span>
              </label>
              <textarea
                id="message"
                name="message"
                rows={5}
                required
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message or inquiry here..."
                className="w-full px-4 py-3 bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-colors resize-none"
              />
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={status.type === 'loading'}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-violet-600 to-pink-600 hover:opacity-90 text-white font-bold rounded-xl transition-all shadow-lg shadow-violet-600/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {status.type === 'loading' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending Message...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Send Message</span>
                </>
              )}
            </button>
          </form>

        </div>

      </div>

    </div>
  );
}