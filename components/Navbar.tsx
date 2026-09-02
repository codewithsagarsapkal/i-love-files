'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Sparkles, ChevronDown, FileText, Image as ImageIcon, 
  FileOutput, Layers, Minimize2, FileCheck, Crop, RefreshCw, 
  Menu, X, Scissors, Lock, Unlock, RotateCw, ShieldCheck
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export default function Navbar() {
  const [activeMenu, setActiveMenu] = useState<'pdf' | 'image' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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
    { name: 'Organize PDF', desc: 'Reorder or delete PDF pages', href: '/tools/organize-pdf', icon: RotateCw },
  ];

  const imageTools = [
    { name: 'Image Converter', desc: 'Convert between PNG, JPG, WEBP', href: '/tools/image-converter', icon: RefreshCw },
    { name: 'Compress Image', desc: 'Reduce image file size fast', href: '/tools/image-compressor', icon: Minimize2 },
    { name: 'Resize Image', desc: 'Change dimensions accurately', href: '/tools/image-resizer', icon: Crop },
    { name: 'EXIF Cleaner', desc: 'Remove image metadata safely', href: '/tools/exif-cleaner', icon: ShieldCheck },
  ];

  return (
    <header className="w-full border-b border-gray-200 dark:border-gray-800/80 bg-white/90 dark:bg-[#121827]/80 backdrop-blur-md sticky top-0 z-50 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between" ref={dropdownRef}>
        
        {/* LOGO */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-white/10 border border-gray-200/80 dark:border-white/15 flex items-center justify-center p-2 shadow-sm group-hover:scale-105 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className="w-full h-full">
              <defs>
                <linearGradient id="sparkleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF3B30" />
                  <stop offset="30%" stopColor="#FFCC00" />
                  <stop offset="65%" stopColor="#34C759" />
                  <stop offset="100%" stopColor="#007AFF" />
                </linearGradient>
              </defs>
              <path 
                d="M 16 2 C 16 9.732, 9.732 16, 2 16 C 9.732 16, 16 22.268, 16 30 C 16 22.268, 22.268 16, 30 16 C 22.268 16, 16 9.732, 16 2 Z" 
                fill="url(#sparkleGrad)" 
              />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-white">I Love Files</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            </div>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium tracking-wider uppercase">100% Free Online File Suite</p>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden md:flex items-center gap-1 text-[15px] font-semibold text-gray-900 dark:text-gray-200">
          
          {/* PDF TOOLS MEGA MENU */}
          <div className="relative">
            <button
              onClick={() => setActiveMenu(activeMenu === 'pdf' ? null : 'pdf')}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl transition-all ${
                activeMenu === 'pdf' 
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30' 
                  : 'hover:bg-gray-100 dark:hover:bg-white/10 text-gray-900 dark:text-gray-100'
              }`}
            >
              <FileText className="w-4 h-4 text-amber-500" />
              <span>PDF Tools</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${activeMenu === 'pdf' ? 'rotate-180 text-amber-500' : 'text-gray-500'}`} />
            </button>

            {activeMenu === 'pdf' && (
              <div className="absolute top-full left-0 mt-3 w-[680px] p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#161d2f] shadow-2xl animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-amber-500" />
                    <span className="text-sm font-bold text-gray-900 dark:text-white tracking-wide">All PDF Conversion & Edit Tools</span>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                    8 Free Tools
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {pdfTools.map((tool, idx) => {
                    const Icon = tool.icon;
                    return (
                      <Link
                        key={idx}
                        href={tool.href}
                        onClick={() => setActiveMenu(null)}
                        className="flex items-center gap-3.5 p-3 rounded-xl bg-gray-50 dark:bg-white/[0.04] hover:bg-amber-500/10 border border-gray-100 dark:border-white/5 hover:border-amber-500/30 transition-all group"
                      >
                        <div className="p-2.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform flex-shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors text-sm">{tool.name}</p>
                          <p className="font-normal text-xs text-gray-600 dark:text-gray-400 mt-0.5">{tool.desc}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* IMAGE TOOLS MEGA MENU */}
          <div className="relative">
            <button
              onClick={() => setActiveMenu(activeMenu === 'image' ? null : 'image')}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl transition-all ${
                activeMenu === 'image' 
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30' 
                  : 'hover:bg-gray-100 dark:hover:bg-white/10 text-gray-900 dark:text-gray-100'
              }`}
            >
              <ImageIcon className="w-4 h-4 text-amber-500" />
              <span>Image Tools</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${activeMenu === 'image' ? 'rotate-180 text-amber-500' : 'text-gray-500'}`} />
            </button>

            {activeMenu === 'image' && (
              <div className="absolute top-full left-0 mt-3 w-[680px] p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#161d2f] shadow-2xl animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-amber-500" />
                    <span className="text-sm font-bold text-gray-900 dark:text-white tracking-wide">Image Processing & Optimization</span>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                    4 Free Tools
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {imageTools.map((tool, idx) => {
                    const Icon = tool.icon;
                    return (
                      <Link
                        key={idx}
                        href={tool.href}
                        onClick={() => setActiveMenu(null)}
                        className="flex items-center gap-3.5 p-3 rounded-xl bg-gray-50 dark:bg-white/[0.04] hover:bg-amber-500/10 border border-gray-100 dark:border-white/5 hover:border-amber-500/30 transition-all group"
                      >
                        <div className="p-2.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform flex-shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors text-sm">{tool.name}</p>
                          <p className="font-normal text-xs text-gray-600 dark:text-gray-400 mt-0.5">{tool.desc}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ESSENTIAL PAGES */}
          <Link href="/about" className="px-4 py-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 text-gray-900 dark:text-gray-100 transition-all">
            About Us
          </Link>
          <Link href="/contact" className="px-4 py-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 text-gray-900 dark:text-gray-100 transition-all">
            Contact Us
          </Link>
          <Link href="/blog" className="px-4 py-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 text-gray-900 dark:text-gray-100 transition-all">
            Blog
          </Link>

        </nav>

        {/* RIGHT SIDE ACTIONS */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
        </div>

        {/* MOBILE MENU TOGGLE BUTTON */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-gray-100"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

      </div>

      {/* MOBILE DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-[#121827] p-4 space-y-4 animate-in slide-in-from-top-4 duration-200">
          
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider px-2">PDF Tools</p>
            <div className="grid grid-cols-2 gap-2">
              {pdfTools.map((tool, idx) => (
                <Link
                  key={idx}
                  href={tool.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 dark:bg-white/5 text-xs text-gray-800 dark:text-gray-200 hover:text-amber-600 dark:hover:text-amber-400 font-medium"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                  <span className="truncate">{tool.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-white/5">
            <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider px-2">Image Tools</p>
            <div className="grid grid-cols-2 gap-2">
              {imageTools.map((tool, idx) => (
                <Link
                  key={idx}
                  href={tool.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 dark:bg-white/5 text-xs text-gray-800 dark:text-gray-200 hover:text-amber-600 dark:hover:text-amber-400 font-medium"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                  <span className="truncate">{tool.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 dark:border-white/5 flex flex-col gap-1 text-sm font-semibold">
            <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="p-2 text-gray-900 dark:text-gray-100 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5">
              About Us
            </Link>
            <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="p-2 text-gray-900 dark:text-gray-100 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5">
              Contact Us
            </Link>
            <Link href="/blog" onClick={() => setMobileMenuOpen(false)} className="p-2 text-gray-900 dark:text-gray-100 rounded-lg hover:bg-gray-100 dark:hover:bg-white/5">
              Blog
            </Link>
          </div>

        </div>
      )}
    </header>
  );
}