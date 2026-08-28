'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, Zap, CheckCircle,
  Image as ImageIcon, Sliders, Shield, Layers, HelpCircle, GripVertical
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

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
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  // Drag and Drop State
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Universal Upgrade Modal States
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  // Helper to prevent UI thread freezing during PDF generation
  const yieldToMain = () => new Promise((resolve) => setTimeout(resolve, 0));

  // Format File Size
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Limit Check Logic
  // Guest Auto-Reset + Limit Check Logic
  const checkAndConsumeLimit = async (count: number = 1): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      const GUEST_LIMIT = 5;
      const today = new Date().toISOString().split('T')[0];
      
      const storedDate = localStorage.getItem('ilovefiles_guest_pdf_date');
      let usage = parseInt(localStorage.getItem('ilovefiles_guest_pdf_usage') || '0', 10);

      // Agar date badal gayi hai toh usage 0 reset karo
      if (storedDate !== today) {
        usage = 0;
        localStorage.setItem('ilovefiles_guest_pdf_date', today);
      }
      
      if (usage >= GUEST_LIMIT) {
        setLimitMessage('Free guest daily limit reached (5/5). Please log in for up to 20 free daily uses.');
        setShowUpgradeModal(true);
        return false;
      }

      localStorage.setItem('ilovefiles_guest_pdf_usage', (usage + 1).toString());
      return true;
    }

    try {
      const response = await fetch('/api/check-limit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, type: 'pdf', count }),
      });
      const data = await response.json();
      
      if (!data.allowed) {
        setLimitMessage(data.message || 'Daily limit reached. Please upgrade.');
        setShowUpgradeModal(true);
        return false;
      }
      return true;
    } catch (e) {
      console.error('Limit check failed', e);
      return true;
    }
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
    setImages((prev) => prev.filter((item) => item.id !== id));
  };

  // Clear All
  const clearAll = () => {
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

  // Canvas JPEG Fallback Converter (Prevents PNG format errors & reduces file size)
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

        // Fill white background for transparent images
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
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

  // Fast, Robust & Safe Conversion Logic
  const processConversion = async () => {
    if (images.length === 0 || isConverting || isCheckingLimit) return;

    setIsCheckingLimit(true);
    const canProceed = await checkAndConsumeLimit(images.length);
    if (!canProceed) {
      setIsCheckingLimit(false);
      return;
    }
    setIsCheckingLimit(false);

    setIsConverting(true);
    setPdfUrl(null);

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

        // Smart Hybrid Embedding with Fallback Catch
        try {
          const fileBuffer = await item.file.arrayBuffer();
          if (item.file.type === 'image/jpeg' || item.file.type === 'image/jpg') {
            embeddedImg = await pdfDoc.embedJpg(fileBuffer);
          } else if (item.file.type === 'image/png') {
            embeddedImg = await pdfDoc.embedPng(fileBuffer);
          } else {
            throw new Error('Non-standard format, fallback to canvas');
          }
        } catch {
          // Fallback if file header is invalid, mismatched, or WebP/other formats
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
      console.error(error);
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>Image to PDF Converter Online Free</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Convert JPG, PNG, and WebP photos into a single professional PDF document.
            </p>
          </div>
        </div>

        {images.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* DROPZONE */}
      {images.length === 0 ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="glass-card border-2 border-dashed border-indigo-500/30 hover:border-indigo-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-indigo-950/10 group space-y-4"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            multiple 
            accept="image/*" 
            className="hidden" 
          />
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400 group-hover:scale-110 transition-transform">
            <ImageIcon className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select or Drag & Drop Images</h3>
            <p className="text-xs text-gray-400">Support for JPG, PNG, WebP images</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>Fast client-side PDF creation</span>
          </div>
        </div>
      ) : (
        /* CONTROLS & IMAGE GRID */
        <div className="space-y-6">
          
          {/* OPTIONS BAR */}
          <div className="glass-card p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 uppercase tracking-wider">
                <Sliders className="w-4 h-4 text-indigo-400" />
                <span>PDF Document Settings</span>
              </h3>
              <span className="text-xs text-gray-400">{images.length} Images Selected</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* PAGE SIZE */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-300">Page Size</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['A4', 'Letter', 'Fit'] as PageSizeOption[]).map((size) => (
                    <button
                      key={size}
                      onClick={() => setPageSize(size)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                        pageSize === size
                          ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                          : 'glass-card border-white/10 text-gray-400 hover:text-white'
                      }`}
                    >
                      {size === 'Fit' ? 'Fit Image' : size}
                    </button>
                  ))}
                </div>
              </div>

              {/* MARGINS */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-300">Page Margins</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['none', 'small', 'large'] as MarginOption[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMargin(m)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold capitalize transition-all ${
                        margin === m
                          ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                          : 'glass-card border-white/10 text-gray-400 hover:text-white'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 rounded-xl glass-card hover:bg-white/10 text-xs font-semibold text-gray-300 transition-all border border-white/10 flex items-center gap-2"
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
                disabled={isConverting || isCheckingLimit}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-600/20"
              >
                <RefreshCw className={`w-4 h-4 ${(isConverting || isCheckingLimit) ? 'animate-spin' : ''}`} />
                <span>{(isConverting || isCheckingLimit) ? 'Processing...' : 'Convert to PDF'}</span>
              </button>
            </div>
          </div>

          {/* SUCCESS DOWNLOAD CARD */}
          {pdfUrl && (
            <div className="glass-card p-6 border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">PDF Created Successfully!</h4>
                  <p className="text-xs text-emerald-300">Your PDF document is ready for download.</p>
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

          {/* HORIZONTAL GRID IMAGE LIST (5 PER ROW ON DESKTOP) WITH DRAG & DROP */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Page Order ({images.length} Pages)
              </h3>
              <span className="text-[11px] text-indigo-400 flex items-center gap-1">
                <GripVertical className="w-3.5 h-3.5" />
                Drag & drop cards to reorder
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {images.map((item, index) => (
                <div 
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  className={`glass-card p-3 rounded-2xl border flex flex-col items-center justify-between cursor-grab active:cursor-grabbing hover:border-indigo-500/50 transition-all group ${
                    draggedIndex === index ? 'opacity-30 border-dashed border-indigo-400 scale-95' : 'border-white/10'
                  }`}
                >
                  {/* CARD HEADER */}
                  <div className="w-full flex items-center justify-between mb-2">
                    <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-300 text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <button
                      onClick={() => removeImage(item.id)}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all border border-red-500/20"
                      title="Remove Image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* THUMBNAIL */}
                  <div className="w-full aspect-square rounded-xl bg-black/40 overflow-hidden border border-white/10 mb-2 relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.previewUrl} alt={item.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-[10px] text-white font-medium">
                      Drag to move
                    </div>
                  </div>

                  {/* DETAILS */}
                  <div className="w-full text-center">
                    <h4 className="text-xs font-semibold text-white truncate w-full" title={item.name}>
                      {item.name}
                    </h4>
                    <span className="text-[10px] text-gray-400">{formatSize(item.size)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Upgrade Modal Integration */}
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        message={limitMessage} 
      />

      {/* GAP & SEO CONTENT SECTION BELOW THE TOOL */}
      <div className="mt-50 mt-[200px] pt-16 border-t border-white/10 space-y-12">
        
        {/* SEO HERO SECTION */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Fast, Secure & Free <span className="text-indigo-400">Image to PDF Converter Online</span>
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            Looking for a simple way to <strong>convert image to pdf free</strong>? Our web tool serves as a complete <strong>image to pdf maker</strong> and <strong>images to pdf create</strong> suite. Easily select photos, <strong>add image to pdf</strong>, arrange page sequences, and <strong>combine image to pdf</strong> in seconds—all without software downloads.
          </p>
        </div>

        {/* HOW TO CONVERT STEPS */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            How to Convert Images to PDF in 3 Simple Steps
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-base">
                1
              </div>
              <h4 className="text-base font-bold text-white">Select or Upload Images</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Choose JPG, PNG, or WebP photos. You can easily <strong>image add to pdf</strong> or <strong>image insert to pdf</strong> workflow by clicking select or dragging files.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-base">
                2
              </div>
              <h4 className="text-base font-bold text-white">Adjust Layout & Sequence</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Reorder uploaded pictures using drag and drop to <strong>images merge to pdf</strong> exactly in the order you want with custom page margins.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-base">
                3
              </div>
              <h4 className="text-base font-bold text-white">Convert & Download</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click convert to run our <strong>online image to pdf converter</strong> engine and <strong>convert image to pdf</strong> instantly.
              </p>
            </div>
          </div>
        </div>

        {/* FEATURES COMPARISON & BENEFITS */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            Powerful Features of Our Image to PDF Free Tool
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Shield className="w-6 h-6 text-indigo-400" />
              <h4 className="text-sm font-bold text-white">100% Secure & Private</h4>
              <p className="text-xs text-gray-400">
                Unlike traditional platforms, all photo processing runs inside your browser. Your confidential files are never stored on external servers.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Zap className="w-6 h-6 text-yellow-400" />
              <h4 className="text-sm font-bold text-white">Ultra-Optimized File Size</h4>
              <p className="text-xs text-gray-400">
                Need to submit job applications? Easily generate clean <strong>image to pdf 200kb</strong> output documents without quality degradation.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Layers className="w-6 h-6 text-purple-400" />
              <h4 className="text-sm font-bold text-white">Multi-Format Merge</h4>
              <p className="text-xs text-gray-400">
                Effortlessly <strong>image combine to pdf</strong> regardless of whether your input consists of JPGs, PNG scans, or WebP graphic assets.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <FileText className="w-6 h-6 text-emerald-400" />
              <h4 className="text-sm font-bold text-white">No Installation Required</h4>
              <p className="text-xs text-gray-400">
                Skip searching for an <strong>image to pdf converter free download</strong>. Convert files directly on mobile or desktop via <strong>image to pdf online</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* FREQUENTLY ASKED QUESTIONS (FAQS) */}
        <div className="glass-card p-8 rounded-2xl border border-white/10 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>Frequently Asked Questions (FAQs)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-300">
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How do I change image to pdf or convert image to pdf free?</h4>
              <p className="text-gray-400 leading-relaxed">
                Simply upload your photos using our <strong>image convert to pdf free</strong> dropzone, select your preferred page margins, and click convert to <strong>image change to pdf</strong> in seconds.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Can I combine multiple photos into a single PDF document?</h4>
              <p className="text-gray-400 leading-relaxed">
                Yes! You can <strong>merge image to pdf</strong> by adding multiple pictures at once. Our <strong>images to pdf maker</strong> allows reordering photos via drag-and-drop so your final output follows your exact page order.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How does I Love Files compare to i love pdf image to pdf, 11zon image to pdf, or pi7 image to pdf?</h4>
              <p className="text-gray-400 leading-relaxed">
                While alternative converters like <strong>i love pdf image to pdf</strong>, <strong>11zon image to pdf</strong>, or <strong>pi7 image to pdf</strong> process files through cloud queues, I Love Files converts documents locally on your device for unmatched privacy and speed.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Is it possible to reduce file size for online portal submissions?</h4>
              <p className="text-gray-400 leading-relaxed">
                Yes, when you <strong>image convert to pdf</strong> with our optimized canvas algorithm, files stay lightweight, making it simple to create <strong>image to pdf 200kb</strong> compliant PDFs.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}