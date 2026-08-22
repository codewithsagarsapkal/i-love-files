'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, Archive, 
  ArrowLeft, Sparkles, Image as ImageIcon, Zap,
  ShieldCheck, HelpCircle, CheckCircle2, ChevronDown, Lock, Layers, FileImage
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

interface ConvertedImage {
  id: string;
  file: File;
  previewUrl: string;
  originalSize: number;
  originalFormat: string;
  convertedSize?: number;
  convertedUrl?: string;
  convertedBlob?: Blob;
  convertedFormat?: string;
  isProcessing?: boolean;
}

type OutputFormat = 'png' | 'jpeg' | 'webp' | 'ico';

export default function ImageConverterPage() {
  const [images, setImages] = useState<ConvertedImage[]>([]);
  const [targetFormat, setTargetFormat] = useState<OutputFormat>('png');
  const [isConvertingAll, setIsConvertingAll] = useState(false);
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const checkAndConsumeLimit = async (count: number = 1): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      const GUEST_LIMIT = 10;
      const usage = parseInt(localStorage.getItem('ilovefiles_guest_converter_usage') || '0', 10);
      
      if (usage >= GUEST_LIMIT) {
        setLimitMessage('Free guest limit reached. Please log in to continue converting images.');
        setShowUpgradeModal(true);
        return false;
      }
      localStorage.setItem('ilovefiles_guest_converter_usage', (usage + count).toString());
      return true;
    }

    try {
      const response = await fetch('/api/check-limit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, type: 'image_converter', count }),
      });
      const data = await response.json();
      
      if (!data.allowed) {
        setLimitMessage(data.message || 'Daily limit reached. Please upgrade to continue.');
        setShowUpgradeModal(true);
        return false;
      }
      return true;
    } catch (e) {
      console.error('Limit check failed', e);
      return true;
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selectedFiles = Array.from(e.target.files);

    const newImages: ConvertedImage[] = selectedFiles.map((file) => {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'image';
      return {
        id: Math.random().toString(36).substring(2, 9),
        file,
        previewUrl: URL.createObjectURL(file),
        originalSize: file.size,
        originalFormat: ext.toUpperCase(),
      };
    });

    setImages((prev) => [...prev, ...newImages]);
  };

  // Convert single image function
  const convertSingleImage = (imgItem: ConvertedImage, format: OutputFormat): Promise<ConvertedImage> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = imgItem.previewUrl;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Special handling for ICO format (resize square icon max 256x256)
        if (format === 'ico') {
          const minDim = Math.min(width, height);
          width = Math.min(minDim, 256);
          height = width;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          resolve({ ...imgItem, isProcessing: false });
          return;
        }

        // Fill background white for non-transparent target formats like JPEG
        if (format === 'jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
        }

        ctx.drawImage(img, 0, 0, width, height);
        const outputMime = format === 'jpeg' ? 'image/jpeg' : format === 'png' ? 'image/png' : format === 'webp' ? 'image/webp' : 'image/x-icon';

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve({ ...imgItem, isProcessing: false });
              return;
            }

            const convertedUrl = URL.createObjectURL(blob);
            resolve({
              ...imgItem,
              convertedSize: blob.size,
              convertedUrl,
              convertedBlob: blob,
              convertedFormat: format.toUpperCase(),
              isProcessing: false,
            });
          },
          outputMime,
          0.92
        );
      };
      img.onerror = () => resolve({ ...imgItem, isProcessing: false });
    });
  };

  // Trigger conversion ONLY on Convert button click
  const processConversion = async (skipLimitCheck = false) => {
    if (images.length === 0 || isConvertingAll) return;

    setIsCheckingLimit(true);
    if (!skipLimitCheck) {
      const canProceed = await checkAndConsumeLimit(images.length);
      if (!canProceed) {
        setIsCheckingLimit(false);
        return;
      }
    }
    setIsCheckingLimit(false);

    setIsConvertingAll(true);
    setImages((prev) => prev.map((img) => ({ ...img, isProcessing: true })));

    const updatedImages = await Promise.all(
      images.map((img) => convertSingleImage(img, targetFormat))
    );

    setImages(updatedImages);
    setIsConvertingAll(false);
  };

  // Format button click ONLY updates state (No auto processing)
  const handleFormatChange = (newFormat: OutputFormat) => {
    setTargetFormat(newFormat);
  };

  const downloadSingle = (img: ConvertedImage) => {
    if (!img.convertedUrl) return;
    const a = document.createElement('a');
    a.href = img.convertedUrl;
    const ext = img.convertedFormat?.toLowerCase() === 'jpeg' ? 'jpg' : (img.convertedFormat?.toLowerCase() || 'png');
    const baseName = img.file.name.replace(/\.[^/.]+$/, "");
    a.download = `${baseName}_converted.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const loadJSZip = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).JSZip) {
        resolve((window as any).JSZip);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
      script.onload = () => resolve((window as any).JSZip);
      script.onerror = () => reject(new Error('Failed to load JSZip library.'));
      document.body.appendChild(script);
    });
  };

  const downloadAllAsZip = async () => {
    if (images.length === 0 || isZipping) return;
    setIsZipping(true);

    try {
      const JSZip = await loadJSZip();
      const zip = new JSZip();

      images.forEach((img, idx) => {
        if (img.convertedBlob) {
          const ext = img.convertedFormat?.toLowerCase() === 'jpeg' ? 'jpg' : (img.convertedFormat?.toLowerCase() || 'png');
          const baseName = img.file.name.replace(/\.[^/.]+$/, "");
          const filename = `${baseName}_${idx + 1}.${ext}`;
          zip.file(filename, img.convertedBlob);
        }
      });

      const content = await zip.generateAsync({ type: 'blob' });
      const zipUrl = URL.createObjectURL(content);

      const a = document.createElement('a');
      a.href = zipUrl;
      a.download = `ILoveFiles_Converted_Images.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(zipUrl);
    } catch (error) {
      alert('Failed to generate ZIP. Please download images individually.');
    } finally {
      setIsZipping(false);
    }
  };

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const clearAll = () => {
    setImages([]);
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqs = [
    {
      question: "How to convert images using I Love Files Image Converter?",
      answer: "Upload your images (JPG, PNG, WebP, etc.) into I Love Files, select your desired output format (PNG, JPG, WEBP, or ICO), and click the 'Convert Images' button. Once converted, download files individually or as a single ZIP folder."
    },
    {
      question: "Can I convert WebP to JPG, WEBP to PNG, or JPG to PNG for free?",
      answer: "Yes! I Love Files allows unlimited free conversion between all popular image formats including WEBP to JPG, WEBP to PNG, JPEG to PNG, PNG to JPG, and PNG to ICO without quality loss."
    },
    {
      question: "Is high resolution and 4K image quality preserved during conversion?",
      answer: "Absolutely. I Love Files HD image converter uses browser-native high quality rendering engine to preserve maximum resolution, color depth, and sharpness even for 4K images and 3000x3000px photos."
    },
    {
      question: "Are my uploaded photos safe and private on I Love Files?",
      answer: "Yes, 100% private and secure. All image conversion happens locally inside your browser memory. Your files are never uploaded to any cloud server or stored anywhere."
    },
    {
      question: "Can I convert images to PDF or Vector format?",
      answer: "I Love Files provides dedicated tools for Image to PDF conversion and Vector graphics. You can convert any uploaded JPG or PNG image into PDF document format instantly using our Image to PDF Converter."
    },
    {
      question: "Why should I use I Love Files over other online image converters?",
      answer: "Unlike traditional converters that require waiting for server uploads, I Love Files processes files instantly inside your web browser. It is faster, completely private, watermark-free, and works on PC, mobile, and tablets seamlessly."
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>Universal Image Converter</span>
              <Sparkles className="w-5 h-5 text-violet-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Convert JPG, PNG, WEBP, ICO & HD images instantly with zero quality loss.
            </p>
          </div>
        </div>

        {images.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-semibold hover:bg-red-500/25 transition-all"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All Files</span>
          </button>
        )}
      </div>

      {/* DROPZONE */}
      {images.length === 0 ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="glass-card border-2 border-dashed border-violet-500/30 hover:border-violet-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-violet-950/10 group space-y-4"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            multiple 
            accept="image/*" 
            className="hidden" 
          />
          <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto text-violet-400 group-hover:scale-110 transition-transform">
            <Upload className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Click or Drag & Drop Images Here</h3>
            <p className="text-xs text-gray-400">Supports PNG, JPG, JPEG, WebP, GIF, BMP, HEIC (Batch convert up to 4K resolution)</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>100% Private Browser Conversion • No Upload Needed</span>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* FORMAT CONTROLS */}
          <div className="glass-card p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">
                  Select Output Format
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'png', label: 'PNG', desc: 'Lossless / Transparent' },
                    { id: 'jpeg', label: 'JPG', desc: 'Universal / Light' },
                    { id: 'webp', label: 'WEBP', desc: 'Modern Web Standard' },
                    { id: 'ico', label: 'ICO', desc: 'Favicon / Icon' },
                  ].map((fmt) => (
                    <button
                      key={fmt.id}
                      onClick={() => handleFormatChange(fmt.id as OutputFormat)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border flex flex-col items-start ${
                        targetFormat === fmt.id
                          ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-600/30'
                          : 'glass-card text-gray-400 hover:text-white border-white/10'
                      }`}
                    >
                      <span className="font-bold">{fmt.label}</span>
                      <span className="text-[10px] opacity-75">{fmt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl glass-card hover:bg-white/10 text-xs font-semibold text-gray-300 transition-all border border-white/10 flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  <span>Add More</span>
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileSelect} 
                  multiple 
                  accept="image/*" 
                  className="hidden" 
                />

                {/* MAIN CONVERT BUTTON - ONLY THIS TRIGGERS PROCESSING */}
                <button
                  onClick={() => processConversion()}
                  disabled={isConvertingAll || isCheckingLimit || images.length === 0}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-all duration-300 ease-in-out active:scale-95 disabled:active:scale-100 flex items-center gap-2 disabled:opacity-50 shadow-md shadow-violet-600/30"
                >
                  <RefreshCw className={`w-4 h-4 ${(isConvertingAll || isCheckingLimit) ? 'animate-spin' : ''}`} />
                  <span>{(isConvertingAll || isCheckingLimit) ? 'Converting...' : `Convert to ${targetFormat.toUpperCase()}`}</span>
                </button>
              </div>

            </div>
          </div>

          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-violet-400" />
              <span>Images List ({images.length})</span>
            </h2>

            <button
              onClick={downloadAllAsZip}
              disabled={isZipping || images.some(img => !img.convertedUrl)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-violet-600 text-white text-xs font-semibold hover:opacity-90 transition-all shadow-lg shadow-pink-600/20 flex items-center gap-2 disabled:opacity-50"
            >
              <Archive className={`w-4 h-4 ${isZipping ? 'animate-bounce' : ''}`} />
              <span>{isZipping ? 'Creating ZIP...' : 'Download All as ZIP'}</span>
            </button>
          </div>

          {/* HORIZONTAL PREVIEW GRID (5 IMAGES PER ROW ON LARGE SCREENS) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {images.map((img) => (
              <div key={img.id} className="glass-card p-3 rounded-2xl flex flex-col justify-between space-y-3 relative group border border-white/10 hover:border-violet-500/40 transition-all">
                
                {/* Image Thumbnail */}
                <div className="w-full h-32 rounded-xl overflow-hidden bg-black/40 border border-white/10 relative flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.previewUrl} alt={img.file.name} className="w-full h-full object-cover" />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/70 border border-white/10 text-[10px] font-bold text-gray-200 uppercase">
                    {img.originalFormat}
                  </span>
                  <button
                    onClick={() => removeImage(img.id)}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-500/80 text-white hover:bg-red-600 transition-all opacity-90 sm:opacity-0 group-hover:opacity-100"
                    title="Remove Image"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* File Details */}
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-white truncate" title={img.file.name}>
                    {img.file.name}
                  </h4>
                  <p className="text-[11px] text-gray-400">
                    Original: <span className="text-gray-300 font-medium">{formatSize(img.originalSize)}</span>
                  </p>
                </div>

                {/* Conversion Status & Action */}
                <div className="pt-2 border-t border-white/5">
                  {img.isProcessing ? (
                    <div className="flex items-center justify-center gap-1.5 py-1 text-[11px] text-violet-400 animate-pulse">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Converting...</span>
                    </div>
                  ) : img.convertedUrl ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-emerald-400 font-bold">
                          {img.convertedFormat}: {formatSize(img.convertedSize || 0)}
                        </span>
                      </div>
                      <button
                        onClick={() => downloadSingle(img)}
                        className="w-full py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white transition-all text-xs font-semibold border border-emerald-500/30 flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  ) : (
                    <div className="text-center text-[11px] text-gray-400 italic py-1">
                      Ready to convert
                    </div>
                  )}
                </div>

              </div>
            ))}
          </div>

        </div>
      )}

      {/* Upgrade Modal Integration */}
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        message={limitMessage} 
      />

      {/* ==================== LARGE GAP + SEO CONTENT SECTION ==================== */}
      <section className="mt-28 sm:mt-40 pt-16 sm:pt-24 border-t border-white/10 space-y-20 text-gray-300">
        
        {/* TARGET FORMATS & KEYWORDS QUICK TAGS */}
        <div className="glass-card p-6 sm:p-8 rounded-2xl border border-violet-500/20 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold">
            <FileImage className="w-4 h-4" />
            <span>All-In-One Image Format Converter</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            Free Online Image Converter to JPG, PNG, WEBP, ICO & PDF - I Love Files
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Convert JPG to PNG, WEBP to JPG, PNG to ICO, or HD 4K photos into high resolution standard formats easily. <strong className="text-white">I Love Files Image Converter</strong> runs directly inside your web browser for 100% fast, free, and secure processing.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {[
              'jpeg to png converter',
              'webp to jpg converter',
              'webp to png converter',
              'png to jpg converter',
              'png to ico converter',
              '4k image converter',
              'high resolution image converter',
              'higher quality image converter',
              '3000x3000 image converter',
              'image converter to pdf',
              'image converter free',
              'i love files image converter'
            ].map((tag) => (
              <span key={tag} className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-violet-300 font-medium">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* 1. HOW TO USE SECTION */}
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Simple Steps</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              How to Convert Images on I Love Files
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 max-w-2xl mx-auto">
              Convert single or multiple images in 3 easy steps without registering or installing software.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-300 font-black text-lg flex items-center justify-center">
                1
              </div>
              <h3 className="text-base font-bold text-white">Select Your Images</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click or drag & drop your photos (JPG, PNG, WebP, HEIC, etc.) into the converter box. You can upload multiple files at once.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-300 font-black text-lg flex items-center justify-center">
                2
              </div>
              <h3 className="text-base font-bold text-white">Choose Output Format</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Select your target format: PNG (Lossless), JPG (Lightweight), WEBP (Web optimized), or ICO (Favicon).
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-300 font-black text-lg flex items-center justify-center">
                3
              </div>
              <h3 className="text-base font-bold text-white">Click Convert & Download</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click the <strong className="text-white">&quot;Convert&quot;</strong> button to process images. Download files individually or grab all converted images in a single ZIP file.
              </p>
            </div>
          </div>
        </div>

        {/* 2. KEY FEATURES SECTION */}
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Features & Advantages</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Why Use I Love Files Image Converter?
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 max-w-2xl mx-auto">
              Engineered for lightning-fast image conversion while preserving HD image resolution.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">100% Client-Side Privacy</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Your files never touch remote servers. Conversion runs completely inside your browser memory using WebAssembly & HTML5 Canvas.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Instant Batch Processing</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Convert dozens of photos in seconds with zero waiting times, no upload queues, and no speed limits.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">HD & 4K Image Resolution</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Convert high resolution photos, 4K wallpapers, and large 3000x3000px graphics without reducing visual quality.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Multi-Format Flexibility</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Seamlessly convert between JPG, PNG, WEBP, ICO, and easily export images to PDF documents on demand.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <Archive className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Download as ZIP</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Export all converted photos at once in a neatly packaged ZIP archive with a single click.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Watermark Free & Free Download</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Enjoy clean converted images free of branding watermarks, restrictions, or hidden fees.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. IN-DEPTH SEO ARTICLE SECTION */}
        <div className="glass-card p-8 rounded-3xl space-y-6 border border-white/10 leading-relaxed text-xs sm:text-sm text-gray-300">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            The Ultimate Online Image Converter Suite by I Love Files
          </h2>
          <p>
            Whether you need a <strong className="text-white">jpeg to png converter</strong> for transparent graphics, a <strong className="text-white">webp to jpg converter</strong> for mobile compatibility, or a <strong className="text-white">png to ico converter</strong> for website favicons, <strong className="text-white">I Love Files Image Converter</strong> provides a comprehensive, browser-based solution.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4">
            <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
              <h3 className="text-base font-bold text-violet-300">Popular Image Conversions Handled:</h3>
              <ul className="list-disc list-inside text-xs text-gray-400 space-y-1 pt-1">
                <li><strong className="text-gray-200">WEBP to JPG & WEBP to PNG:</strong> Convert modern WebP graphics back into widely supported JPG/PNG photos.</li>
                <li><strong className="text-gray-200">JPG to PNG & PNG to JPG:</strong> Switch between compressed photos and lossless transparent graphics.</li>
                <li><strong className="text-gray-200">PNG to ICO Converter:</strong> Create 256x256 custom favicons for websites and desktop shortcuts.</li>
                <li><strong className="text-gray-200">Image to PDF Converter:</strong> Quickly compile photos and scanned documents into PDF files.</li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
              <h3 className="text-base font-bold text-violet-300">High Resolution & 4K Image Quality</h3>
              <p className="text-xs text-gray-400">
                Standard online tools often downscale graphics or distort colors. <strong className="text-gray-200">I Love Files</strong> functions as a higher quality image converter capable of retaining crisp details for 4K images, 3000x3000px banners, photos, and vector export workflows.
              </p>
            </div>
          </div>

          <p>
            With support for batch conversion and single-click ZIP archive downloads, <strong className="text-white">I Love Files</strong> makes image management simple, secure, and fast on PC, Mac, Android, and iOS devices.
          </p>
        </div>

        {/* 4. FAQ SECTION */}
        <div className="space-y-8 max-w-3xl mx-auto pb-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Questions & Answers</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-gray-400">
              Find quick answers regarding image conversions on I Love Files.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="glass-card rounded-2xl overflow-hidden transition-all border border-white/10 hover:border-violet-500/30"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-semibold text-white hover:text-violet-300 text-sm"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-violet-400 transition-transform duration-200 flex-shrink-0 ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openFaq === idx && (
                  <div className="px-5 pb-5 text-xs text-gray-400 border-t border-white/5 pt-3 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </section>

    </div>
  );
}