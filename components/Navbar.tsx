'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { 
  User as UserIcon, LogIn, Sparkles, ChevronDown, 
  FileText, Image as ImageIcon, FileOutput, Layers, 
  Minimize2, FileCheck, Crop, RefreshCw, Menu, X, ArrowRight,
  Scissors, Lock, Unlock, RotateCw, Wand2, ShieldCheck, BookOpen
} from 'lucide-react';
import { User } from '@supabase/supabase-js';

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [activeMenu, setActiveMenu] = useState<'pdf' | 'image' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const supabase = createClient();

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };

    fetchUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pdfTools = [
    { name: 'PDF to Image', desc: 'Convert PDF to JPG/PNG images', href: '/tools/pdf-to-image', icon: FileOutput },
    { name: 'Image to PDF', desc: 'Convert photos to PDF doc', href: '/tools/image-to-pdf', icon: FileCheck },
    { name: 'Merge PDF', desc: 'Combine multiple PDFs into one', href: '/tools/pdf-merger', icon: Layers },
    { name: 'Split PDF', desc: 'Extract specific pages from PDF', href: '/tools/pdf-splitter', icon: Scissors },
    { name: 'Compress PDF', desc: 'Reduce PDF file size easily', href: '/tools/pdf-compressor', icon: Minimize2 },
    { name: 'Protect PDF', desc: 'Add password encryption', href: '/tools/protect-pdf', icon: Lock },
    { name: 'PDF Editor', desc: 'Edit PDF content & text', href: '/tools/pdf-editor', icon: Unlock },
    { name: 'Organize PDF', desc: 'Reorder or delete PDF pages', href: '/tools/pdf-organizer', icon: RotateCw },
  ];

  const imageTools = [
    { name: 'Image Converter', desc: 'Convert between PNG, JPG, WEBP', href: '/tools/image-converter', icon: RefreshCw },
    { name: 'Compress Image', desc: 'Reduce image file size fast', href: '/tools/image-compressor', icon: Minimize2 },
    { name: 'Resize Image', desc: 'Change dimensions accurately', href: '/tools/image-resizer', icon: Crop },
    { name: 'EXIF Cleaner', desc: 'Remove image metadata safely', href: '/tools/exif-cleaner', icon: ShieldCheck },
  ];

  return (
    <header className="w-full border-b border-white/10 bg-black/20 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between" ref={dropdownRef}>
        
        {/* LOGO */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
            ILF
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-extrabold tracking-tight text-white">I Love Files</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <p className="text-[10px] text-gray-400 font-medium tracking-wider uppercase">Online File Suite</p>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION & MEGA MENUS */}
        <nav className="hidden md:flex items-center gap-2 text-xs font-medium text-gray-300">
          
          {/* PDF TOOLS MEGA MENU TRIGGER */}
          <div className="relative">
            <button
              onClick={() => setActiveMenu(activeMenu === 'pdf' ? null : 'pdf')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all ${
                activeMenu === 'pdf' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'hover:bg-white/10 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4 text-amber-400" />
              <span className="font-semibold text-sm">PDF Tools</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMenu === 'pdf' ? 'rotate-180 text-amber-400' : ''}`} />
            </button>

            {/* PDF SOLID BIG MEGA DROPDOWN */}
            {activeMenu === 'pdf' && (
              <div className="absolute top-full left-0 mt-3 w-[680px] p-5 rounded-2xl border border-white/15 bg-[#0b0f19] shadow-[0_20px_50px_rgba(0,0,0,0.9)] animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-amber-400" />
                    <span className="text-sm font-bold text-white tracking-wide">All PDF Conversion & Edit Tools</span>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                    8 Online Tools
                  </span>
                </div>

                {/* Horizontal Grid (2 Columns) */}
                <div className="grid grid-cols-2 gap-3">
                  {pdfTools.map((tool, idx) => {
                    const Icon = tool.icon;
                    return (
                      <Link
                        key={idx}
                        href={tool.href}
                        onClick={() => setActiveMenu(null)}
                        className="flex items-center gap-3.5 p-3 rounded-xl bg-white/[0.03] hover:bg-amber-500/10 border border-white/5 hover:border-amber-500/30 transition-all group"
                      >
                        <div className="p-2.5 rounded-lg bg-amber-500/15 text-amber-400 group-hover:scale-110 transition-transform flex-shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-white group-hover:text-amber-400 transition-colors text-xs">{tool.name}</p>
                          <p className="text-[11px] text-gray-400 mt-0.5">{tool.desc}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* IMAGE TOOLS MEGA MENU TRIGGER */}
          <div className="relative">
            <button
              onClick={() => setActiveMenu(activeMenu === 'image' ? null : 'image')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition-all ${
                activeMenu === 'image' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'hover:bg-white/10 hover:text-white'
              }`}
            >
              <ImageIcon className="w-4 h-4 text-amber-400" />
              <span className="font-semibold text-sm">Image Tools</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeMenu === 'image' ? 'rotate-180 text-amber-400' : ''}`} />
            </button>

            {/* IMAGE SOLID BIG MEGA DROPDOWN */}
            {activeMenu === 'image' && (
              <div className="absolute top-full left-0 mt-3 w-[680px] p-5 rounded-2xl border border-white/15 bg-[#0b0f19] shadow-[0_20px_50px_rgba(0,0,0,0.9)] animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-amber-400" />
                    <span className="text-sm font-bold text-white tracking-wide">Image Processing & Optimization</span>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                    4 Online Tools
                  </span>
                </div>

                {/* Horizontal Grid (2 Columns) */}
                <div className="grid grid-cols-2 gap-3">
                  {imageTools.map((tool, idx) => {
                    const Icon = tool.icon;
                    return (
                      <Link
                        key={idx}
                        href={tool.href}
                        onClick={() => setActiveMenu(null)}
                        className="flex items-center gap-3.5 p-3 rounded-xl bg-white/[0.03] hover:bg-amber-500/10 border border-white/5 hover:border-amber-500/30 transition-all group"
                      >
                        <div className="p-2.5 rounded-lg bg-amber-500/15 text-amber-400 group-hover:scale-110 transition-transform flex-shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-bold text-white group-hover:text-amber-400 transition-colors text-xs">{tool.name}</p>
                          <p className="text-[11px] text-gray-400 mt-0.5">{tool.desc}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* PAGE LINKS */}
          <Link href="/pricing" className="px-3.5 py-2 text-sm font-semibold rounded-xl hover:bg-white/10 hover:text-white transition-all">
            Pricing
          </Link>
          <Link href="/about" className="px-3.5 py-2 text-sm font-semibold rounded-xl hover:bg-white/10 hover:text-white transition-all">
            About Us
          </Link>
          <Link href="/contact" className="px-3.5 py-2 text-sm font-semibold rounded-xl hover:bg-white/10 hover:text-white transition-all">
            Contact Us
          </Link>
          <Link href="/blog" className="px-3.5 py-2 text-sm font-semibold text-amber-400 rounded-xl hover:bg-amber-500/10 transition-all border border-amber-500/20">
            Blog
          </Link>

        </nav>

        {/* RIGHT SIDE USER / LOGIN ACTION */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <Link 
              href="/dashboard" 
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-amber-500/50 transition-all text-xs text-gray-200 group"
            >
              <UserIcon className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
              <span className="max-w-[180px] truncate">{user.email}</span>
            </Link>
          ) : (
            <Link 
              href="/login" 
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:opacity-90 text-white text-xs font-bold transition-all shadow-lg shadow-amber-600/20"
            >
              <LogIn className="w-4 h-4" />
              <span>Login</span>
            </Link>
          )}
        </div>

        {/* MOBILE MENU TOGGLE BUTTON */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

      </div>

      {/* MOBILE DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0b0f19] p-4 space-y-4 animate-in slide-in-from-top-4 duration-200">
          
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wider px-2">PDF Tools</p>
            <div className="grid grid-cols-2 gap-2">
              {pdfTools.map((tool, idx) => (
                <Link
                  key={idx}
                  href={tool.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-white/5 text-xs text-gray-300 hover:text-amber-400"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span className="truncate">{tool.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-white/5">
            <p className="text-[10px] font-bold text-amber-400 uppercase tracking-wider px-2">Image Tools</p>
            <div className="grid grid-cols-2 gap-2">
              {imageTools.map((tool, idx) => (
                <Link
                  key={idx}
                  href={tool.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-white/5 text-xs text-gray-300 hover:text-amber-400"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span className="truncate">{tool.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-white/5 flex flex-col gap-2 text-xs font-semibold">
            <Link href="/pricing" onClick={() => setMobileMenuOpen(false)} className="p-2 text-gray-300 hover:text-white">
              Pricing Plans
            </Link>
            <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="p-2 text-gray-300 hover:text-white">
              About Us
            </Link>
            <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="p-2 text-gray-300 hover:text-white">
              Contact Us
            </Link>
            <Link href="/blog" onClick={() => setMobileMenuOpen(false)} className="p-2 text-amber-400 hover:text-white font-bold">
              Blog
            </Link>
          </div>

          <div className="pt-2 border-t border-white/10">
            {user ? (
              <Link 
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 text-xs text-amber-300 font-bold"
              >
                <span>Dashboard ({user.email?.split('@')[0]})</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link 
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white text-xs font-bold"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </Link>
            )}
          </div>

        </div>
      )}
    </header>
  );
}