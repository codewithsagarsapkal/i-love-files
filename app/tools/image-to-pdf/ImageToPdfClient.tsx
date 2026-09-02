'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, Zap,
  Image as ImageIcon, Sliders, Shield, Layers, HelpCircle, GripVertical, ChevronDown
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 🔴 AD SLOTS FOR IMAGE TO PDF TOOL
const AD_SLOTS = {
  ACTION_BANNER: '8432264569', // Ad below controls / options
  MIDDLE_BANNER: '3076101302', // Ad above SEO content & FAQs
};

const SHOW_ADS = false; // Production me live karne par true karein

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  size: number;
}

type PageSizeOption = 'A4' | 'Letter' | 'Fit';
type MarginOption = 'none' | 'small' | 'large';

export default function ImageToPdfClient() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>('A4');
  const [margin, setMargin] = useState<MarginOption>('small');
  const [isConverting, setIsConverting] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  // Drag and Drop State
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to prevent UI thread freezing during large PDF generation
  const yieldToMain = () => new Promise((resolve) => setTimeout(resolve, 0));

  // Format File Size
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Handle Image Selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selectedFiles = Array.from(e.target.files).filter((f) =>
      f.type.startsWith('image/')
    );

    const newItems: ImageItem[] = selectedFiles.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name,
      size: file.size,
    }));

    setImages((prev) => [...prev, ...newItems]);
    setPdfUrl(null);
  };

  // Drag and Drop Event Handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) return;

    const updated = [...images];
    const [draggedItem] = updated.splice(draggedIndex, 1);
    updated.splice(dropIndex, 0, draggedItem);

    setImages(updated);
    setDraggedIndex(null);
  };

  // Remove Single Image
  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  // Clear All
  const clearAll = () => {
    images.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    setImages([]);
    setPdfUrl(null);
  };

  // Dynamic Loader for pdf-lib
  const loadPdfLib = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).PDFLib) {
        resolve((window as any).PDFLib);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
      script.onload = () => resolve((window as any).PDFLib);
      script.onerror = () => reject(new Error('Failed to load PDF library.'));
      document.body.appendChild(script);
    });
  };

  // Helper to read image element dimensions
  const getImageDimensions = (url: string): Promise<{ width: number; height: number }> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = url;
      img.onload = () => resolve({ width: img.width, height: img.height });
      img.onerror = () => resolve({ width: 595.28, height: 841.89 });
    });
  };

  // Memory-Safe Canvas JPEG Fallback Converter for Large Files
  const imageToJpegArrayBuffer = (url: string): Promise<ArrayBuffer> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = url;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject('Canvas context error');

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
            canvas.width = 0;
            canvas.height = 0;
            if (!blob) return reject('Blob conversion failed');
            blob.arrayBuffer().then(resolve).catch(reject);
          },
          'image/jpeg',
          0.85
        );
      };
      img.onerror = reject;
    });
  };

  // 100% Free, Fast & Unrestricted PDF Generation Engine
  const processConversion = async () => {
    if (images.length === 0 || isConverting) return;

    setIsConverting(true);
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl(null);
    }

    try {
      const { PDFDocument } = await loadPdfLib();
      const pdfDoc = await PDFDocument.create();

      let defaultWidth = 595.28; // A4
      let defaultHeight = 841.89;

      if (pageSize === 'Letter') {
        defaultWidth = 612.00;
        defaultHeight = 792.00;
      }

      let marginVal = 0;
      if (margin === 'small') marginVal = 20;
      if (margin === 'large') marginVal = 40;

      for (let i = 0; i < images.length; i++) {
        const item = images[i];

        await yieldToMain();

        const dimensions = await getImageDimensions(item.previewUrl);
        let embeddedImg;

        try {
          const fileBuffer = await item.file.arrayBuffer();
          if (item.file.type === 'image/jpeg' || item.file.type === 'image/jpg') {
            embeddedImg = await pdfDoc.embedJpg(fileBuffer);
          } else if (item.file.type === 'image/png') {
            embeddedImg = await pdfDoc.embedPng(fileBuffer);
          } else {
            throw new Error('Fallback to canvas conversion for webp/other formats');
          }
        } catch {
          const jpegBuffer = await imageToJpegArrayBuffer(item.previewUrl);
          embeddedImg = await pdfDoc.embedJpg(jpegBuffer);
        }

        let pageWidth = defaultWidth;
        let pageHeight = defaultHeight;

        if (pageSize === 'Fit') {
          pageWidth = dimensions.width + marginVal * 2;
          pageHeight = dimensions.height + marginVal * 2;
        }

        const page = pdfDoc.addPage([pageWidth, pageHeight]);

        const availWidth = pageWidth - marginVal * 2;
        const availHeight = pageHeight - marginVal * 2;

        const imgAspect = dimensions.width / dimensions.height;
        const pageAspect = availWidth / availHeight;

        let renderWidth = availWidth;
        let renderHeight = availHeight;

        if (imgAspect > pageAspect) {
          renderHeight = availWidth / imgAspect;
        } else {
          renderWidth = availHeight * imgAspect;
        }

        const xPos = (pageWidth - renderWidth) / 2;
        const yPos = (pageHeight - renderHeight) / 2;

        page.drawImage(embeddedImg, {
          x: xPos,
          y: yPos,
          width: renderWidth,
          height: renderHeight,
        });
      }

      await yieldToMain();
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
    } catch (error) {
      console.error('PDF Conversion error:', error);
      alert('Failed to convert images to PDF. Please try again.');
    } finally {
      setIsConverting(false);
    }
  };

  const downloadPdf = () => {
    if (!pdfUrl) return;
    const a = document.createElement('a');
    a.href = pdfUrl;
    a.download = `ilovefiles_Images_Converted.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const faqs = [
    {
      q: "How do I change image to pdf or convert image to pdf free?",
      a: "Simply upload your photos using our dropzone, select your preferred page margins or page sizes, and click convert to turn images into PDF in seconds."
    },
    {
      q: "Can I combine multiple photos into a single PDF document?",
      a: "Yes! You can add multiple pictures at once. Our images to pdf maker allows reordering photos via drag-and-drop so your final output follows your exact page order."
    },
    {
      q: "How does I Love Files compare to other online image converters?",
      a: "While alternative converters process files through external cloud servers, I Love Files converts documents locally in your browser RAM for maximum privacy, faster speed, and zero file limits."
    },
    {
      q: "Is it possible to reduce file size for online portal submissions?",
      a: "Yes, when you convert images with our optimized canvas algorithm, the resulting PDF stays lightweight, making it simple to generate compliant small-size PDFs."
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-gray-900 dark:text-gray-100">
      
      {/* 1. TOOL HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link 
            href="/" 
            className="p-2.5 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 text-gray-700 dark:text-gray-300 transition-all shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <span>Image to PDF Converter Online Free</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Convert unlimited JPG, PNG, and WebP photos into a single professional PDF document on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        {images.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* 2. DROPZONE OR CONTROL STATE */}
      {images.length === 0 ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white dark:bg-white/[0.02] border-2 border-dashed border-violet-500/30 hover:border-violet-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-violet-50 dark:hover:bg-violet-950/10 group flex flex-col items-center justify-center gap-4 shadow-sm min-h-[260px]"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            multiple 
            accept="image/*" 
            className="hidden" 
          />
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <ImageIcon className="w-8 h-8 shrink-0" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop Images</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Support for JPG, PNG, WebP images — 100% Free & Unlimited</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free & Secure browser processing — No uploads needed</span>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* OPTIONS BAR */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-white/10">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">
                <Sliders className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span>PDF Document Settings</span>
              </h3>
              <span className="text-xs text-gray-500 dark:text-gray-400 font-semibold">{images.length} Images Selected</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* PAGE SIZE */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Page Size</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['A4', 'Letter', 'Fit'] as PageSizeOption[]).map((size) => (
                    <button
                      key={size}
                      onClick={() => setPageSize(size)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                        pageSize === size
                          ? 'bg-gradient-to-r from-violet-600 to-pink-600 text-white border-transparent shadow-md shadow-violet-600/20'
                          : 'bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:border-violet-500/40'
                      }`}
                    >
                      {size === 'Fit' ? 'Fit Image' : size}
                    </button>
                  ))}
                </div>
              </div>

              {/* MARGINS */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Page Margins</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['none', 'small', 'large'] as MarginOption[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMargin(m)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold capitalize transition-all ${
                        margin === m
                          ? 'bg-gradient-to-r from-violet-600 to-pink-600 text-white border-transparent shadow-md shadow-violet-600/20'
                          : 'bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:border-violet-500/40'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-gray-200 dark:border-white/10">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 transition-all border border-gray-200 dark:border-white/10 flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span>Add More Images</span>
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileSelect} 
                multiple 
                accept="image/*" 
                className="hidden" 
              />

              <button
                onClick={processConversion}
                disabled={isConverting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20"
              >
                <RefreshCw className={`w-4 h-4 ${isConverting ? 'animate-spin' : ''}`} />
                <span>{isConverting ? 'Processing PDF...' : 'Convert to PDF'}</span>
              </button>
            </div>
          </div>

          {/* AD SLOT 1: BELOW CONTROLS */}
          {SHOW_ADS && (
            <div className="w-full flex flex-col items-center justify-center">
              <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
                Advertisement
              </div>
              <AdBanner
                key="image-pdf-action-horizontal-ad"
                slotId={AD_SLOTS.ACTION_BANNER}
                className="w-full h-[90px] sm:h-[120px]"
                format="horizontal"
              />
            </div>
          )}

          {/* SUCCESS DOWNLOAD CARD */}
          {pdfUrl && (
            <div className="p-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg">
                  ✓
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">PDF Created Successfully!</h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">Your document is ready for download.</p>
                </div>
              </div>

              <button
                onClick={downloadPdf}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </button>
            </div>
          )}

          {/* HORIZONTAL GRID IMAGE LIST WITH DRAG & DROP */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Page Order ({images.length} Pages)
              </h3>
              <span className="text-[11px] text-violet-600 dark:text-violet-400 flex items-center gap-1 font-semibold">
                <GripVertical className="w-3.5 h-3.5" />
                Drag & drop cards to reorder
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {images.map((item, index) => (
                <div 
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  className={`p-3 rounded-2xl bg-white dark:bg-white/[0.03] border flex flex-col items-center justify-between cursor-grab active:cursor-grabbing hover:border-violet-500/50 transition-all group shadow-sm ${
                    draggedIndex === index ? 'opacity-30 border-dashed border-violet-400 scale-95' : 'border-gray-200/90 dark:border-white/5'
                  }`}
                >
                  {/* CARD HEADER */}
                  <div className="w-full flex items-center justify-between mb-2">
                    <span className="w-6 h-6 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <button
                      onClick={() => removeImage(item.id)}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 transition-all border border-red-500/20"
                      title="Remove Image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* THUMBNAIL */}
                  <div className="w-full aspect-square rounded-xl bg-gray-100 dark:bg-black/40 overflow-hidden border border-gray-200/80 dark:border-white/10 mb-2 relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.previewUrl} alt={item.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-[10px] text-white font-medium">
                      Drag to move
                    </div>
                  </div>

                  {/* DETAILS */}
                  <div className="w-full text-center">
                    <h4 className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate w-full" title={item.name}>
                      {item.name}
                    </h4>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400">{formatSize(item.size)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* AD SLOT 2: MIDDLE CONTENT HORIZONTAL AD */}
      {SHOW_ADS && (
        <div className="w-full flex flex-col items-center justify-center my-6">
          <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
            Advertisement
          </div>
          <AdBanner
            key="image-pdf-middle-horizontal-ad"
            slotId={AD_SLOTS.MIDDLE_BANNER}
            className="w-full h-[90px] sm:h-[120px]"
            format="horizontal"
          />
        </div>
      )}

      {/* 3. SEO & INFORMATIONAL CONTENT SECTION */}
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-12">
        
        {/* SEO HERO SECTION */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Fast, Secure & 100% Free <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">Image to PDF Converter Online</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Looking for an unlimited way to <strong>convert image to pdf free</strong>? Our web tool serves as a complete <strong>image to pdf maker</strong> suite. Easily select photos, <strong>add image to pdf</strong>, arrange page sequences, and <strong>combine image to pdf</strong> in seconds—all without limitations or registration.
          </p>
        </div>

        {/* HOW TO CONVERT STEPS */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center">
            How to Convert Images to PDF in 3 Simple Steps
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-base">
                1
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Select or Upload Images</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Choose JPG, PNG, or WebP photos. You can easily <strong>image add to pdf</strong> or <strong>image insert to pdf</strong> workflow by clicking select or dragging files.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-pink-500/10 text-pink-600 dark:text-pink-400 flex items-center justify-center font-bold text-base">
                2
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Adjust Layout & Sequence</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Reorder uploaded pictures using drag and drop to <strong>images merge to pdf</strong> exactly in the order you want with custom page margins.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-base">
                3
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Convert & Download</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click convert to run our <strong>online image to pdf converter</strong> engine and <strong>convert image to pdf</strong> instantly.
              </p>
            </div>
          </div>
        </div>

        {/* FEATURES CARDS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Secure & Private</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              All photo processing runs client-side inside your browser. Your confidential files are never stored or uploaded to external servers.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Ultra-Optimized File Size</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Need to submit job applications? Easily generate clean <strong>image to pdf 200kb</strong> output documents without quality degradation.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Multi-Format Merge</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Effortlessly <strong>image combine to pdf</strong> regardless of whether your input consists of JPGs, PNG scans, or WebP graphic assets.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <FileText className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">No Limits & No Signup</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Enjoy zero limits on file count or file sizes. Convert as many documents as you need completely free of charge.
            </p>
          </div>
        </div>

        {/* ACCORDION FAQ SECTION */}
        <div className="space-y-8 max-w-4xl mx-auto pt-4">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Got Questions?</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Frequently Asked Questions
            </h3>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <details 
                key={idx} 
                className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/40 transition-all cursor-pointer shadow-sm [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex items-center justify-between font-semibold text-gray-900 dark:text-white text-[15px] sm:text-[16px] list-none">
                  <span>{faq.q}</span>
                  <span className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-500 group-open:rotate-180 transition-transform">
                    <ChevronDown className="w-5 h-5" />
                  </span>
                </summary>
                <p className="mt-4 text-[15px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-white/5 pt-4">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}