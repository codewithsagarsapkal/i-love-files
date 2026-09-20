'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Sparkles, ChevronDown, FileText, Image as ImageIcon, 
  Layers, Minimize2, RefreshCw, Menu, X, Scissors, 
  Lock, Unlock, ShieldAlert, Eraser, FileCode, QrCode, 
  FileSpreadsheet, Table, Video, Trash2, Edit3, FileType, 
  Maximize2, Combine
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

export default function Navbar() {
  const [activeMenu, setActiveMenu] = useState<'pdf' | 'image' | 'video' | null>(null);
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
    { name: 'PDF Merger', desc: 'Combine multiple PDFs', href: '/tools/pdf-merger', icon: Combine },
    { name: 'PDF Splitter', desc: 'Extract pages from PDF', href: '/tools/pdf-splitter', icon: Scissors },
    { name: 'Image to PDF', desc: 'Convert photos to PDF', href: '/tools/image-to-pdf', icon: ImageIcon },
    { name: 'PDF to Image', desc: 'Convert PDF to PNG/JPG', href: '/tools/pdf-to-image', icon: FileText },
    { name: 'PDF Compressor', desc: 'Reduce PDF file size', href: '/tools/pdf-compressor', icon: Minimize2 },
    { name: 'Word to PDF', desc: 'Convert DOC/DOCX to PDF', href: '/tools/word-to-pdf', icon: FileType },
    { name: 'Excel to PDF', desc: 'Convert XLS/XLSX to PDF', href: '/tools/excel-to-pdf-converter', icon: FileSpreadsheet },
    { name: 'PDF to Excel', desc: 'Extract tables to Excel', href: '/tools/pdf-to-excel-converter', icon: Table },
    { name: 'Pages to PDF', desc: 'Convert Apple Pages to PDF', href: '/tools/pages-to-pdf', icon: FileText },
    { name: 'Protect PDF', desc: 'Set password encryption', href: '/tools/protect-pdf', icon: Lock },
    { name: 'Unlock PDF', desc: 'Remove password & security', href: '/tools/unlock-pdf', icon: Unlock },
    { name: 'Organize PDF', desc: 'Reorder or rotate pages', href: '/tools/organize-pdf', icon: Layers },
    { name: 'Remove Pages', desc: 'Delete specific PDF pages', href: '/tools/remove-pdf-pages', icon: Trash2 },
    { name: 'PDF Editor', desc: 'Annotate & edit content', href: '/tools/pdf-editor', icon: Edit3 },
  ];

  const imageTools = [
    { name: 'AI BG Remover', desc: 'Remove image background', href: '/tools/image-bg-remover', icon: Eraser },
    { name: 'Compress Image', desc: 'Reduce file size in KB/MB', href: '/tools/image-compressor', icon: Minimize2 },
    { name: 'Image Converter', desc: 'PNG, JPG, WebP, AVIF', href: '/tools/image-converter', icon: RefreshCw },
    { name: 'HEIC to JPG', desc: 'Convert iPhone HEIC photos', href: '/tools/heic-to-jpg', icon: FileType },
    { name: 'Resize & Crop', desc: 'Change dimensions & crop', href: '/tools/image-resizer', icon: Maximize2 },
    { name: 'HTML to Image', desc: 'Convert code to image', href: '/tools/html-to-image', icon: FileCode },
    { name: 'QR Generator', desc: 'Generate custom QR codes', href: '/tools/qr-code-generator', icon: QrCode },
    { name: 'EXIF Cleaner', desc: 'Remove camera metadata', href: '/tools/exif-cleaner', icon: ShieldAlert },
  ];

  const videoTools = [
    { name: 'MOV to MP4', desc: 'Convert Apple MOV to MP4', href: '/tools/mov-to-mp4', icon: Video },
    { name: 'MP4 to MOV', desc: 'Convert MP4 to MOV format', href: '/tools/mp4-to-mov', icon: Video },
    { name: 'Video Compressor', desc: 'Compress videos locally', href: '/tools/video-compressor', icon: Minimize2 },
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
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl transition-all ${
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
              <div className="absolute top-full left-0 mt-3 w-[880px] p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#161d2f] shadow-2xl animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-amber-500" />
                    <span className="text-sm font-bold text-gray-900 dark:text-white tracking-wide">All PDF Utilities</span>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                    14 Free Tools
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 max-h-[440px] overflow-y-auto pr-1">
                  {pdfTools.map((tool, idx) => {
                    const Icon = tool.icon;
                    return (
                      <Link
                        key={idx}
                        href={tool.href}
                        onClick={() => setActiveMenu(null)}
                        className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-white/[0.04] hover:bg-amber-500/10 border border-gray-100 dark:border-white/5 hover:border-amber-500/30 transition-all group"
                      >
                        <div className="p-2.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform flex-shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="overflow-hidden">
                          <p className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors text-sm truncate">{tool.name}</p>
                          <p className="font-normal text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{tool.desc}</p>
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
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl transition-all ${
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
                    8 Free Tools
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
                          <p className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors text-sm">{tool.name}</p>
                          <p className="font-normal text-xs text-gray-500 dark:text-gray-400 mt-0.5">{tool.desc}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* VIDEO TOOLS DROPDOWN */}
          <div className="relative">
            <button
              onClick={() => setActiveMenu(activeMenu === 'video' ? null : 'video')}
              className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl transition-all ${
                activeMenu === 'video' 
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30' 
                  : 'hover:bg-gray-100 dark:hover:bg-white/10 text-gray-900 dark:text-gray-100'
              }`}
            >
              <Video className="w-4 h-4 text-amber-500" />
              <span>Video Tools</span>
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${activeMenu === 'video' ? 'rotate-180 text-amber-500' : 'text-gray-500'}`} />
            </button>

            {activeMenu === 'video' && (
              <div className="absolute top-full left-0 mt-3 w-[360px] p-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#161d2f] shadow-2xl animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-2.5 mb-3">
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-amber-500" />
                    <span className="text-xs font-bold text-gray-900 dark:text-white tracking-wide">Video Processing</span>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                    3 Tools
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  {videoTools.map((tool, idx) => {
                    const Icon = tool.icon;
                    return (
                      <Link
                        key={idx}
                        href={tool.href}
                        onClick={() => setActiveMenu(null)}
                        className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 dark:bg-white/[0.04] hover:bg-amber-500/10 border border-gray-100 dark:border-white/5 hover:border-amber-500/30 transition-all group"
                      >
                        <div className="p-2 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform flex-shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors text-sm">{tool.name}</p>
                          <p className="font-normal text-xs text-gray-500 dark:text-gray-400 mt-0.5">{tool.desc}</p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ESSENTIAL PAGES */}
          <Link href="/about" className="px-3.5 py-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 text-gray-900 dark:text-gray-100 transition-all">
            About Us
          </Link>
          <Link href="/contact" className="px-3.5 py-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 text-gray-900 dark:text-gray-100 transition-all">
            Contact Us
          </Link>
          <Link href="/blog" className="px-3.5 py-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 text-gray-900 dark:text-gray-100 transition-all">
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
        <div className="md:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-[#121827] p-4 space-y-4 animate-in slide-in-from-top-4 duration-200 max-h-[80vh] overflow-y-auto">
          
          {/* PDF TOOLS */}
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider px-2">PDF Tools ({pdfTools.length})</p>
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

          {/* IMAGE TOOLS */}
          <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-white/5">
            <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider px-2">Image Tools ({imageTools.length})</p>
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

          {/* VIDEO TOOLS */}
          <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-white/5">
            <p className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider px-2">Video Tools ({videoTools.length})</p>
            <div className="grid grid-cols-2 gap-2">
              {videoTools.map((tool, idx) => (
                <Link
                  key={idx}
                  href={tool.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 dark:bg-white/5 text-xs text-gray-800 dark:text-gray-200 hover:text-amber-600 dark:hover:text-amber-400 font-medium"
                >
                  <Video className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                  <span className="truncate">{tool.name}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* PAGES */}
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