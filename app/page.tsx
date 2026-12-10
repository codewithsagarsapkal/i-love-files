'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Minimize2, RefreshCw, Maximize2, ShieldAlert, 
  Combine, Scissors, Image as ImageIcon, FileText, 
  Sparkles, ArrowRight, Lock, Unlock, FileArchive, 
  Layers, Trash2, Edit3, FileType, Zap,
  HelpCircle, ChevronDown, Cpu, LockKeyhole,
  Eraser, FileCode, QrCode, FileSpreadsheet, Table, Video
} from 'lucide-react';

export default function Home() {
  // State for Sub-Category Filtering
  const [pdfTab, setPdfTab] = useState('All');
  const [imageTab, setImageTab] = useState('All');
  const [videoTab, setVideoTab] = useState('All');

  // Image Tools List with Category tags
  const imageTools = [
    {
      name: "AI Background Remover",
      desc: "Remove image background instantly with client-side AI precision.",
      icon: Eraser,
      link: "/tools/image-bg-remover",
      badge: "AI Tool",
      category: "AI & Privacy"
    },
    {
      name: "Image Compressor",
      desc: "Compress JPG, PNG, WebP under specific KB/MB with high quality.",
      icon: Minimize2,
      link: "/tools/image-compressor",
      badge: "Popular",
      category: "Compress & Resize"
    },
    {
      name: "Universal Format Converter",
      desc: "Convert PNG, JPG, WebP, AVIF & HEIC to any format instantly.",
      icon: RefreshCw,
      link: "/tools/image-converter",
      badge: "Batch",
      category: "Convert"
    },
    {
      name: "HEIC to JPG",
      desc: "Convert iPhone HEIC photos to widely supported JPG format instantly.",
      icon: FileType,
      link: "/tools/heic-to-jpg",
      badge: "Convert",
      category: "Convert"
    },
    {
      name: "Resizer & Cropper",
      desc: "Resize by pixels, aspect ratio, or social media presets.",
      icon: Maximize2,
      link: "/tools/image-resizer",
      badge: "Presets",
      category: "Compress & Resize"
    },
    {
      name: "HTML to Image",
      desc: "Convert raw HTML code and web snippets directly into crisp images.",
      icon: FileCode,
      link: "/tools/html-to-image",
      badge: "Code",
      category: "Convert"
    },
    {
      name: "QR Code Generator",
      desc: "Generate customizable, high-resolution QR codes for URLs and text.",
      icon: QrCode,
      link: "/tools/qr-code-generator",
      badge: "Utility",
      category: "AI & Privacy"
    },
    {
      name: "EXIF Privacy Cleaner",
      desc: "Remove location, camera info & metadata from photos.",
      icon: ShieldAlert,
      link: "/tools/exif-cleaner",
      badge: "Privacy",
      category: "AI & Privacy"
    }
  ];

  // PDF Tools List with Category tags
  const pdfTools = [
    {
      name: "PDF Merger",
      desc: "Combine multiple PDF files into one clean document.",
      icon: Combine,
      link: "/tools/pdf-merger",
      badge: "Fast",
      category: "Organize & Edit"
    },
    {
      name: "PDF Splitter",
      desc: "Extract pages or split large PDFs into separate files.",
      icon: Scissors,
      link: "/tools/pdf-splitter",
      badge: "Easy",
      category: "Organize & Edit"
    },
    {
      name: "Image to PDF",
      desc: "Convert JPG/PNG images into a single professional PDF.",
      icon: ImageIcon,
      link: "/tools/image-to-pdf",
      badge: "Popular",
      category: "Convert"
    },
    {
      name: "PDF to High-Res Images",
      desc: "Convert each PDF page into high quality PNG/JPG images.",
      icon: FileText,
      link: "/tools/pdf-to-image",
      badge: "HD Output",
      category: "Convert"
    },
    {
      name: "PDF Compressor",
      desc: "Reduce PDF file size while maintaining optimum quality.",
      icon: FileArchive,
      link: "/tools/pdf-compressor",
      badge: "Optimize",
      category: "Optimize"
    },
    {
      name: "Word to PDF",
      desc: "Convert Word documents (.doc/.docx) to PDF format.",
      icon: FileType,
      link: "/tools/word-to-pdf",
      badge: "Convert",
      category: "Convert"
    },
    {
      name: "Excel to PDF",
      desc: "Convert Excel spreadsheets (.xls/.xlsx) into clean PDF documents.",
      icon: FileSpreadsheet,
      link: "/tools/excel-to-pdf-converter",
      badge: "Convert",
      category: "Convert"
    },
    {
      name: "PDF to Excel",
      desc: "Extract tables and structured data from PDF into editable Excel files.",
      icon: Table,
      link: "/tools/pdf-to-excel-converter",
      badge: "Data",
      category: "Convert"
    },
    {
      name: "Pages to PDF",
      desc: "Convert Apple Pages documents into universal PDF format seamlessly.",
      icon: FileText,
      link: "/tools/pages-to-pdf",
      badge: "Mac/Apple",
      category: "Convert"
    },
    {
      name: "Protect PDF",
      desc: "Set strong password encryption to secure sensitive PDFs.",
      icon: Lock,
      link: "/tools/protect-pdf",
      badge: "Secure",
      category: "Security"
    },
    {
      name: "Unlock PDF",
      desc: "Remove password, encryption, and security restrictions from PDF files.",
      icon: Unlock,
      link: "/tools/unlock-pdf",
      badge: "Unlock",
      category: "Security"
    },
    {
      name: "Organize PDF",
      desc: "Reorder, rotate, or re-arrange PDF pages effortlessly.",
      icon: Layers,
      link: "/tools/organize-pdf",
      badge: "Organize",
      category: "Organize & Edit"
    },
    {
      name: "Remove PDF Pages",
      desc: "Delete unwanted pages directly from your PDF file.",
      icon: Trash2,
      link: "/tools/remove-pdf-pages",
      badge: "Clean",
      category: "Organize & Edit"
    },
    {
      name: "PDF Editor",
      desc: "Annotate, draw, highlight, and edit content in PDF.",
      icon: Edit3,
      link: "/tools/pdf-editor",
      badge: "Editor",
      category: "Organize & Edit"
    }
  ];

  // Video Tools List with Category tags
  const videoTools = [
    {
      name: "MOV to MP4",
      desc: "Convert Apple MOV video files to standard MP4 format easily.",
      icon: Video,
      link: "/tools/mov-to-mp4",
      badge: "Convert",
      category: "Convert"
    },
    {
      name: "MP4 to MOV",
      desc: "Convert MP4 videos into MOV format for editing software compatibility.",
      icon: Video,
      link: "/tools/mp4-to-mov",
      badge: "Convert",
      category: "Convert"
    },
    {
      name: "Video Compressor",
      desc: "Compress video files locally without losing quality.",
      icon: Minimize2,
      link: "/tools/video-compressor",
      badge: "Optimize",
      category: "Compress"
    }
  ];

  // FAQ Content Array
  const faqs = [
    {
      q: "Are my sensitive files uploaded to your servers?",
      a: "Absolutely not. All processing happens 100% locally inside your web browser using WebAssembly. Your documents and photos never cross over the internet or touch any remote server, guaranteeing absolute privacy."
    },
    {
      q: "Is there any daily limit or subscription cost?",
      a: "Zero limits and zero fees. You can process unlimited files, compress images to any target size, and merge endless PDF pages without paying a single rupee or creating an account."
    },
    {
      q: "How does ILoveFiles process files so quickly?",
      a: "Because your files aren't uploaded or downloaded over slow internet connections, your computer's own CPU handles the tasks directly. This results in instant, zero-latency execution."
    },
    {
      q: "Can I use ILoveFiles on mobile or offline?",
      a: "Yes! ILoveFiles is fully responsive for Mobile/Tablet devices. Once the page is loaded, most processing tools will function even without an active internet connection."
    }
  ];

  // Category Filtering Logic
  const filteredPdfTools = pdfTools.filter(tool => pdfTab === 'All' || tool.category === pdfTab);
  const filteredImageTools = imageTools.filter(tool => imageTab === 'All' || tool.category === imageTab);
  const filteredVideoTools = videoTools.filter(tool => videoTab === 'All' || tool.category === videoTab);

  // Structured Data Schema
  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "I Love Files",
    "url": "https://ilovefiles.in",
    "description": "Fast, private and modern 100% free image compressor, converter, and PDF tools in your browser without server upload or daily limits.",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "All",
    "offers": { "@type": "Offer", "priceCurrency": "INR", "price": "0" }
  };

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "I Love Files Online Utilities",
    "itemListElement": [...imageTools, ...pdfTools, ...videoTools].map((tool, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": tool.name,
      "url": `https://ilovefiles.in${tool.link}`
    }))
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(item => ({
      "@type": "Question",
      "name": item.q,
      "acceptedAnswer": { "@type": "Answer", "text": item.a }
    }))
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-20">

        {/* 1. PDF UTILITY TOOLS (NOW TOP SECTION) */}
        <section id="pdf-tools" className="space-y-6 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">PDF Utility Tools</h2>
                <p className="text-sm font-normal text-gray-600 dark:text-gray-400">Combine, split, edit, compress and convert PDF documents</p>
              </div>
            </div>

            {/* PDF Filter Tabs */}
            <div className="flex flex-wrap gap-1.5 p-1 bg-gray-100 dark:bg-white/5 rounded-xl border border-gray-200/80 dark:border-white/10 text-xs font-medium">
              {['All', 'Organize & Edit', 'Convert', 'Optimize', 'Security'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setPdfTab(tab)}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    pdfTab === tab
                      ? 'bg-indigo-600 text-white shadow-sm font-semibold'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredPdfTools.map((tool, idx) => {
              const Icon = tool.icon;
              return (
                <Link 
                  key={idx} 
                  href={tool.link} 
                  className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-indigo-500/50 dark:hover:border-indigo-500/50 shadow-sm hover:shadow-md dark:shadow-none transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-gray-100 dark:bg-white/5 text-indigo-700 dark:text-indigo-300 border border-gray-200 dark:border-white/10">
                        {tool.badge}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">{tool.name}</h3>
                      <p className="text-sm font-normal text-gray-600 dark:text-gray-400 mt-2 line-clamp-2 leading-relaxed">{tool.desc}</p>
                    </div>
                  </div>
                  <div className="mt-6 flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-1 transition-transform">
                    <span>Open Tool</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 2. IMAGE PROCESSING TOOLS */}
        <section id="image-tools" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-pink-500/10 text-pink-600 dark:text-pink-400">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Image Processing Tools</h2>
                <p className="text-sm font-normal text-gray-600 dark:text-gray-400">Super fast client-side image editing and format conversion</p>
              </div>
            </div>

            {/* Image Filter Tabs */}
            <div className="flex flex-wrap gap-1.5 p-1 bg-gray-100 dark:bg-white/5 rounded-xl border border-gray-200/80 dark:border-white/10 text-xs font-medium">
              {['All', 'Compress & Resize', 'Convert', 'AI & Privacy'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setImageTab(tab)}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    imageTab === tab
                      ? 'bg-pink-600 text-white shadow-sm font-semibold'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredImageTools.map((tool, idx) => {
              const Icon = tool.icon;
              return (
                <Link 
                  key={idx} 
                  href={tool.link} 
                  className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 dark:hover:border-violet-500/50 shadow-sm hover:shadow-md dark:shadow-none transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="p-3 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-gray-100 dark:bg-white/5 text-violet-700 dark:text-violet-300 border border-gray-200 dark:border-white/10">
                        {tool.badge}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors">{tool.name}</h3>
                      <p className="text-sm font-normal text-gray-600 dark:text-gray-400 mt-2 line-clamp-2 leading-relaxed">{tool.desc}</p>
                    </div>
                  </div>
                  <div className="mt-6 flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-400 group-hover:translate-x-1 transition-transform">
                    <span>Open Tool</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3. VIDEO PROCESSING TOOLS */}
        <section id="video-tools" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Video className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Video Processing Tools</h2>
                <p className="text-sm font-normal text-gray-600 dark:text-gray-400">Convert and compress video files locally in browser</p>
              </div>
            </div>

            {/* Video Filter Tabs */}
            <div className="flex flex-wrap gap-1.5 p-1 bg-gray-100 dark:bg-white/5 rounded-xl border border-gray-200/80 dark:border-white/10 text-xs font-medium">
              {['All', 'Convert', 'Compress'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setVideoTab(tab)}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    videoTab === tab
                      ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredVideoTools.map((tool, idx) => {
              const Icon = tool.icon;
              return (
                <Link 
                  key={idx} 
                  href={tool.link} 
                  className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 shadow-sm hover:shadow-md dark:shadow-none transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-gray-100 dark:bg-white/5 text-emerald-700 dark:text-emerald-300 border border-gray-200 dark:border-white/10">
                        {tool.badge}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">{tool.name}</h3>
                      <p className="text-sm font-normal text-gray-600 dark:text-gray-400 mt-2 line-clamp-2 leading-relaxed">{tool.desc}</p>
                    </div>
                  </div>
                  <div className="mt-6 flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform">
                    <span>Open Tool</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 4. WHY CHOOSE I LOVE FILES SECTION */}
        <section className="pt-16 border-t border-gray-200 dark:border-white/10 space-y-12">
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400 bg-violet-500/10 px-3 py-1 rounded-full">
              Engineered for Privacy
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
              Why Choose <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">I Love Files?</span>
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base font-normal">
              Say goodbye to risky server uploads and annoying daily limits. Modern WebAssembly tech powers complete client-side processing right in your browser.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-gradient-to-b from-violet-500/5 to-transparent bg-white dark:bg-white/[0.02] border border-gray-200/90 dark:border-white/5 relative overflow-hidden group hover:border-violet-500/40 transition-all">
              <div className="p-4 w-fit rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-400 mb-6 group-hover:scale-110 transition-transform">
                <LockKeyhole className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Your Files Stay With You</h3>
              <p className="text-sm font-normal text-gray-600 dark:text-gray-400 leading-relaxed">
                Most tools run entirely in your browser, so bank statements, ID photos and private PDFs never leave your device. The few tools that need a server delete your file right after conversion.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-gradient-to-b from-pink-500/5 to-transparent bg-white dark:bg-white/[0.02] border border-gray-200/90 dark:border-white/5 relative overflow-hidden group hover:border-pink-500/40 transition-all">
              <div className="p-4 w-fit rounded-2xl bg-pink-500/10 text-pink-600 dark:text-pink-400 mb-6 group-hover:scale-110 transition-transform">
                <Zap className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Instant Execution</h3>
              <p className="text-sm font-normal text-gray-600 dark:text-gray-400 leading-relaxed">
                Eliminate waiting times. Compress, convert, or merge gigabytes of files instantly without waiting for network transfers.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-gradient-to-b from-indigo-500/5 to-transparent bg-white dark:bg-white/[0.02] border border-gray-200/90 dark:border-white/5 relative overflow-hidden group hover:border-indigo-500/40 transition-all">
              <div className="p-4 w-fit rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
                <Cpu className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Browser-Native WASM</h3>
              <p className="text-sm font-normal text-gray-600 dark:text-gray-400 leading-relaxed">
                Powered by compiled C++ & Rust WebAssembly modules to give you desktop-grade compression performance inside modern web apps.
              </p>
            </div>
          </div>
        </section>

        {/* 5. HERO / WORKSPACE BANNER SECTION (SHIFTED BELOW WHY CHOOSE) */}
        <section className="text-center space-y-6 py-12 px-6 rounded-3xl bg-gradient-to-b from-violet-500/5 via-pink-500/5 to-transparent border border-gray-200/80 dark:border-white/5">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-xs sm:text-sm text-violet-600 dark:text-violet-300 border border-violet-500/30">
            <Sparkles className="w-4 h-4 text-violet-500 dark:text-violet-400" />
            <span>100% Free • No Registration Required • Runs Directly in Browser</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white max-w-4xl mx-auto leading-tight">
            All-In-One <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 via-pink-600 to-indigo-600 dark:from-violet-400 dark:via-pink-400 dark:to-indigo-400">Free Image, PDF & Video Tools</span> Workspace
          </h1>

          <p className="text-gray-600 dark:text-gray-400 text-base sm:text-lg max-w-2xl mx-auto font-normal">
            Compress, convert, merge and edit PDFs, images and videos for free. Most tools run right in your browser, with no sign-up and no watermark.
          </p>

          <div className="flex justify-center gap-4 pt-4">
            <a href="#pdf-tools" className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-semibold hover:opacity-90 transition-all shadow-lg shadow-violet-600/30 flex items-center gap-2">
              <span>Explore All Free Tools</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        {/* 6. ACCORDION FAQ SECTION */}
        <section className="space-y-8 max-w-4xl mx-auto pt-4">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Got Questions?</span>
            </div>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white">
              Frequently Asked Questions
            </h3>
            <p className="text-sm font-normal text-gray-600 dark:text-gray-400">
              Everything you need to know about our browser tools and privacy model.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <details 
                key={idx} 
                className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/40 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer"
              >
                <summary className="flex items-center justify-between font-semibold text-gray-900 dark:text-white text-[14px] sm:text-[16px] list-none">
                  <span>{faq.q}</span>
                  <span className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-500 group-open:rotate-180 transition-transform">
                    <ChevronDown className="w-5 h-5" />
                  </span>
                </summary>
                <p className="mt-4 text-sm font-normal text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-white/5 pt-4">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </section>

      </div>
    </>
  );
}