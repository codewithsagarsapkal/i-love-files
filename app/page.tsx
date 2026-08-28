'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Minimize2, RefreshCw, Maximize2, ShieldAlert, 
  Combine, Scissors, Image as ImageIcon, FileText, 
  Sparkles, ArrowRight, Lock, Unlock, FileArchive, 
  Layers, Trash2, Edit3, FileType, ShieldCheck, Zap, HardDrive
} from 'lucide-react';

export default function Home() {
  // Image Tools List
  const imageTools = [
    {
      name: "Smart Image Compressor",
      desc: "Compress JPG, PNG, WebP under specific KB/MB with high quality.",
      icon: Minimize2,
      link: "/tools/image-compressor",
      badge: "Popular"
    },
    {
      name: "Universal Format Converter",
      desc: "Convert PNG, JPG, WebP, AVIF & HEIC to any format instantly.",
      icon: RefreshCw,
      link: "/tools/image-converter",
      badge: "Batch"
    },
    {
      name: "Resizer & Cropper",
      desc: "Resize by pixels, aspect ratio, or social media presets.",
      icon: Maximize2,
      link: "/tools/image-resizer",
      badge: "Presets"
    },
    {
      name: "EXIF Privacy Cleaner",
      desc: "Remove location, camera info & metadata from photos.",
      icon: ShieldAlert,
      link: "/tools/exif-cleaner",
      badge: "Privacy"
    }
  ];

  // PDF Tools List
  const pdfTools = [
    {
      name: "PDF Merger",
      desc: "Combine multiple PDF files into one clean document.",
      icon: Combine,
      link: "/tools/pdf-merger",
      badge: "Fast"
    },
    {
      name: "PDF Splitter",
      desc: "Extract pages or split large PDFs into separate files.",
      icon: Scissors,
      link: "/tools/pdf-splitter",
      badge: "Easy"
    },
    {
      name: "Image to PDF",
      desc: "Convert JPG/PNG images into a single professional PDF.",
      icon: ImageIcon,
      link: "/tools/image-to-pdf",
      badge: "Popular"
    },
    {
      name: "PDF to High-Res Images",
      desc: "Convert each PDF page into high quality PNG/JPG images.",
      icon: FileText,
      link: "/tools/pdf-to-image",
      badge: "HD Output"
    },
    {
      name: "PDF Compressor",
      desc: "Reduce PDF file size while maintaining optimum quality.",
      icon: FileArchive,
      link: "/tools/pdf-compressor",
      badge: "Optimize"
    },
    {
      name: "Protect PDF",
      desc: "Set strong password encryption to secure sensitive PDFs.",
      icon: Lock,
      link: "/tools/protect-pdf",
      badge: "Secure"
    },
    {
      name: "Unlock PDF",
      desc: "Remove password, encryption, and security restrictions from PDF files.",
      icon: Unlock,
      link: "/tools/unlock-pdf",
      badge: "Unlock"
    },
    {
      name: "Organize PDF",
      desc: "Reorder, rotate, or re-arrange PDF pages effortlessly.",
      icon: Layers,
      link: "/tools/organize-pdf",
      badge: "Organize"
    },
    {
      name: "Remove PDF Pages",
      desc: "Delete unwanted pages directly from your PDF file.",
      icon: Trash2,
      link: "/tools/remove-pdf-pages",
      badge: "Clean"
    },
    {
      name: "PDF Editor",
      desc: "Annotate, draw, highlight, and edit content in PDF.",
      icon: Edit3,
      link: "/tools/pdf-editor",
      badge: "Editor"
    },
    {
      name: "Word to PDF",
      desc: "Convert Word documents (.doc/.docx) to PDF format.",
      icon: FileType,
      link: "/tools/word-to-pdf",
      badge: "Convert"
    }
  ];

  // Schema.org Structured Data for Google Rich Snippets
  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "I Love Files",
    "url": "https://ilovefiles.in",
    "description": "Fast, private and modern image compressor, converter, and PDF tools in your browser without server upload.",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "All",
    "offers": {
      "@type": "AggregateOffer",
      "priceCurrency": "INR",
      "lowPrice": "0",
      "highPrice": "599",
      "offerCount": "4"
    }
  };

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "I Love Files Online Utilities",
    "itemListElement": [...imageTools, ...pdfTools].map((tool, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": tool.name,
      "url": `https://ilovefiles.in${tool.link}`
    }))
  };

  return (
    <>
      {/* Google Structured Data Script Inject */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-20">
        
        {/* HERO SECTION */}
        <section className="text-center space-y-6 pt-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-xs sm:text-sm text-violet-300 border border-violet-500/30">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span>100% Secure • Private • Runs Directly in Browser</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight">
            All-In-One <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-pink-400 to-indigo-400">Image & PDF Tools</span> Workspace
          </h1>

          <p className="text-gray-400 text-base sm:text-lg max-w-2xl mx-auto">
            Process unlimited files locally without uploading to server. Compress, convert, merge, and edit instantly with extreme speed.
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <a href="#tools" className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-semibold hover:opacity-90 transition-all shadow-lg shadow-violet-600/30 flex items-center gap-2">
              <span>Explore Tools</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link href="/pricing" className="px-8 py-3.5 rounded-xl glass-card text-white font-semibold hover:bg-white/10 transition-all border border-white/10">
              View Pricing
            </Link>
          </div>
        </section>

        {/* TOOLS GRID SECTION */}
        <section id="tools" className="space-y-12">
          
          {/* IMAGE TOOLS */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-pink-500/10 text-pink-400">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Image Processing Tools</h2>
                <p className="text-xs text-gray-400">Super fast client-side image editing and format conversion</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {imageTools.map((tool, idx) => {
                const Icon = tool.icon;
                return (
                  <Link key={idx} href={tool.link} className="glass-card glass-card-hover p-6 flex flex-col justify-between group">
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 group-hover:scale-110 transition-transform">
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-white/5 text-violet-300 border border-white/10">
                          {tool.badge}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white group-hover:text-violet-300 transition-colors">{tool.name}</h3>
                        <p className="text-xs text-gray-400 mt-2 line-clamp-2 leading-relaxed">{tool.desc}</p>
                      </div>
                    </div>
                    <div className="mt-6 flex items-center gap-1 text-xs font-semibold text-violet-400 group-hover:translate-x-1 transition-transform">
                      <span>Open Tool</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* PDF TOOLS */}
          <div className="space-y-6 pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">PDF Utility Tools</h2>
                <p className="text-xs text-gray-400">Combine, split, edit, compress and convert PDF documents</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {pdfTools.map((tool, idx) => {
                const Icon = tool.icon;
                return (
                  <Link key={idx} href={tool.link} className="glass-card glass-card-hover p-6 flex flex-col justify-between group">
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform">
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-white/5 text-indigo-300 border border-white/10">
                          {tool.badge}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-white group-hover:text-indigo-300 transition-colors">{tool.name}</h3>
                        <p className="text-xs text-gray-400 mt-2 line-clamp-2 leading-relaxed">{tool.desc}</p>
                      </div>
                    </div>
                    <div className="mt-6 flex items-center gap-1 text-xs font-semibold text-indigo-400 group-hover:translate-x-1 transition-transform">
                      <span>Open Tool</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

        </section>

        {/* SEO CONTENT & FEATURES SECTION */}
        <section className="pt-12 border-t border-white/10 space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-bold text-white">Why Choose I Love Files?</h2>
            <p className="text-gray-400 text-sm max-w-2xl mx-auto">
              Fastest, most secure WebAssembly & WebGPU powered browser tools for all your document & image processing needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-card p-6 space-y-3">
              <div className="p-3 w-fit rounded-xl bg-violet-500/10 text-violet-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white">100% Client-Side Privacy</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Your files never touch remote servers. All compression, conversion, merging, and editing happen right inside your browser memory.
              </p>
            </div>

            <div className="glass-card p-6 space-y-3">
              <div className="p-3 w-fit rounded-xl bg-pink-500/10 text-pink-400">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white">Lightning Fast Speed</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Say goodbye to upload and download waiting times. Process multi-megabyte PDFs and batch images in milliseconds.
              </p>
            </div>

            <div className="glass-card p-6 space-y-3">
              <div className="p-3 w-fit rounded-xl bg-indigo-500/10 text-indigo-400">
                <HardDrive className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white">No File Size Limitations</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Pro members get zero restriction on file count or size. Effortlessly convert HEIC photos, compress PDFs, and organize multi-page docs.
              </p>
            </div>
          </div>
        </section>

      </div>
    </>
  );
}