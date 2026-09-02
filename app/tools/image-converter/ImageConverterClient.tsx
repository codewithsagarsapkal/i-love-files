'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, Archive, 
  ArrowLeft, Sparkles, Image as ImageIcon, Zap,
  ShieldCheck, HelpCircle, CheckCircle2, ChevronDown, Lock, Layers, FileImage
} from 'lucide-react';
import AdBanner from '@/components/AdBanner'; // AdBanner Component Import

// 🔴 APNI ADSENSE SLOT IDs YAHA ADD KAREIN
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

// Toggle for Ads Visibility
const SHOW_ADS = false; // Live hone par true kar dein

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

export default function ImageConverterClient() {
  const [images, setImages] = useState<ConvertedImage[]>([]);
  const [targetFormat, setTargetFormat] = useState<OutputFormat>('png');
  const [isConvertingAll, setIsConvertingAll] = useState(false);
  const [isZipping, setIsZipping] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const convertSingleImage = (imgItem: ConvertedImage, format: OutputFormat): Promise<ConvertedImage> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = imgItem.previewUrl;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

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

  const processConversion = async () => {
    if (images.length === 0 || isConvertingAll) return;

    setIsConvertingAll(true);
    setImages((prev) => prev.map((img) => ({ ...img, isProcessing: true })));

    const updatedImages = await Promise.all(
      images.map((img) => convertSingleImage(img, targetFormat))
    );

    setImages(updatedImages);
    setIsConvertingAll(false);
  };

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
    setImages((prev) => {
      const filtered = prev.filter((img) => img.id !== id);
      const removedItem = prev.find((img) => img.id === id);
      if (removedItem?.previewUrl) URL.revokeObjectURL(removedItem.previewUrl);
      if (removedItem?.convertedUrl) URL.revokeObjectURL(removedItem.convertedUrl);
      return filtered;
    });
  };

  const clearAll = () => {
    images.forEach((img) => {
      if (img.previewUrl) URL.revokeObjectURL(img.previewUrl);
      if (img.convertedUrl) URL.revokeObjectURL(img.convertedUrl);
    });
    setImages([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const faqs = [
    {
      q: "How to convert images using I Love Files Image Converter?",
      a: "Upload your images (JPG, PNG, WebP, etc.) into I Love Files, select your desired output format (PNG, JPG, WEBP, or ICO), and click the 'Convert' button. Once converted, download files individually or as a single ZIP folder."
    },
    {
      q: "Can I convert WebP to JPG, WEBP to PNG, or JPG to PNG for free?",
      a: "Yes! I Love Files allows unlimited free conversion between all popular image formats including WEBP to JPG, WEBP to PNG, JPEG to PNG, PNG to JPG, and PNG to ICO without quality loss."
    },
    {
      q: "Is high resolution and 4K image quality preserved during conversion?",
      a: "Absolutely. I Love Files HD image converter uses browser-native high quality rendering engine to preserve maximum resolution, color depth, and sharpness even for 4K images and 3000x3000px photos."
    },
    {
      q: "Are my uploaded photos safe and private on I Love Files?",
      a: "Yes, 100% private and secure. All image conversion happens locally inside your browser memory. Your files are never uploaded to any cloud server or stored anywhere."
    },
    {
      q: "Can I convert images to PDF or Vector format?",
      a: "I Love Files provides dedicated tools for Image to PDF conversion and Vector graphics. You can convert any uploaded JPG or PNG image into PDF document format instantly using our Image to PDF Converter."
    },
    {
      q: "Why should I use I Love Files over other online image converters?",
      a: "Unlike traditional converters that require waiting for server uploads, I Love Files processes files instantly inside your web browser. It is faster, completely private, watermark-free, and works on PC, mobile, and tablets seamlessly."
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-gray-900 dark:text-gray-100">
      
      {/* TOOL HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 text-gray-700 dark:text-gray-300 transition-all shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <span>Universal Image Converter</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Convert JPG, PNG, WEBP, ICO & HD images instantly with zero quality loss on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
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

      {/* DROPZONE */}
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
            <Upload className="w-8 h-8 shrink-0" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Click or Drag & Drop Images Here</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Supports PNG, JPG, JPEG, WebP, GIF, BMP, HEIC (Batch convert up to 4K resolution)</p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free & Secure browser conversion — No uploads needed</span>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* FORMAT CONTROLS */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-5">
            <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-white/5">
              
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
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
                      className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all border flex flex-col items-start ${
                        targetFormat === fmt.id
                          ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-600/30'
                          : 'bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white border-gray-200 dark:border-white/10'
                      }`}
                    >
                      <span className="font-bold">{fmt.label}</span>
                      <span className="text-[10px] opacity-75">{fmt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 w-full xl:w-auto justify-end">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 transition-all border border-gray-200 dark:border-white/10 flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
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

                <button
                  onClick={() => processConversion()}
                  disabled={isConvertingAll || images.length === 0}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20"
                >
                  <RefreshCw className={`w-4 h-4 ${isConvertingAll ? 'animate-spin' : ''}`} />
                  <span>{isConvertingAll ? 'Converting...' : `Convert to ${targetFormat.toUpperCase()}`}</span>
                </button>

                {images.some(img => img.convertedUrl) && (
                  <button
                    onClick={downloadAllAsZip}
                    disabled={isZipping}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30 disabled:opacity-50"
                  >
                    <Archive className={`w-4 h-4 ${isZipping ? 'animate-bounce' : ''}`} />
                    <span>{isZipping ? 'Creating ZIP...' : 'Download All ZIP'}</span>
                  </button>
                )}
              </div>

            </div>
          </div>

          {/* AD SLOT 1: BELOW TOOL CONTROLS */}
          {SHOW_ADS && (
            <div className="w-full flex flex-col items-center justify-center">
              <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
                Advertisement
              </div>
              <AdBanner
                key="tool-action-horizontal-ad"
                slotId={AD_SLOTS.ACTION_BANNER}
                className="w-full h-[90px] sm:h-[120px]"
                format="horizontal"
              />
            </div>
          )}

          {/* PREVIEW GRID */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Uploaded Images ({images.length})
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {images.map((img) => (
                <div 
                  key={img.id} 
                  className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-3 rounded-2xl relative group hover:border-violet-500/50 transition-all space-y-2 flex flex-col justify-between shadow-sm"
                >
                  <button
                    onClick={() => removeImage(img.id)}
                    className="absolute top-2 right-2 p-1 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-600 dark:text-red-400 transition-all border border-red-500/30 z-10"
                    title="Remove"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>

                  <div className="w-full aspect-square rounded-xl bg-gray-100 dark:bg-black/40 overflow-hidden border border-gray-200 dark:border-white/10 flex items-center justify-center p-1 relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={img.previewUrl} 
                      alt={img.file.name} 
                      className="max-h-full max-w-full object-contain rounded" 
                    />
                    <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-black/70 border border-white/10 text-[9px] font-bold text-gray-200 uppercase">
                      {img.originalFormat}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-gray-900 dark:text-white truncate" title={img.file.name}>
                      {img.file.name}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
                      <span>Original: {formatSize(img.originalSize)}</span>
                    </div>
                    {img.convertedSize !== undefined && (
                      <div className="flex items-center justify-between text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                        <span>New: {formatSize(img.convertedSize)}</span>
                        <span>{img.convertedFormat}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-1">
                    {img.isProcessing ? (
                      <div className="flex items-center justify-center gap-1.5 py-1.5 text-xs text-violet-600 dark:text-violet-400 font-medium">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Converting...</span>
                      </div>
                    ) : img.convertedUrl ? (
                      <button
                        onClick={() => downloadSingle(img)}
                        className="w-full py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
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

        </div>
      )}

      {/* AD SLOT 2: MIDDLE CONTENT HORIZONTAL AD */}
      {SHOW_ADS && (
        <div className="w-full flex flex-col items-center justify-center my-6">
          <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
            Advertisement
          </div>
          <AdBanner
            key="tool-middle-horizontal-ad"
            slotId={AD_SLOTS.MIDDLE_BANNER}
            className="w-full h-[90px] sm:h-[120px]"
            format="horizontal"
          />
        </div>
      )}

      {/* SEO & INFORMATIONAL CONTENT SECTION */}
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-12">
        
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-semibold">
            <FileImage className="w-4 h-4" />
            <span>All-In-One Image Format Converter</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Free Online Image Converter to <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">JPG, PNG, WEBP, ICO & PDF</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Convert JPG to PNG, WEBP to JPG, PNG to ICO, or HD 4K photos into high-resolution standard formats easily. <strong className="text-gray-900 dark:text-white">ILoveFiles Image Converter</strong> runs directly inside your web browser for 100% fast, free, and secure client-side processing.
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
              '3000x3000 image converter',
              'image converter free',
              'i love files image converter'
            ].map((tag) => (
              <span key={tag} className="px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-violet-700 dark:text-violet-300 font-medium">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* HOW TO USE SECTION */}
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Simple Steps</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              How to Convert Images on ILoveFiles
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 max-w-2xl mx-auto font-normal">
              Convert single or multiple images in 3 easy steps without registering or installing software.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 font-black text-lg flex items-center justify-center">
                1
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Select Your Images</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click or drag & drop your photos (JPG, PNG, WebP, HEIC, etc.) into the converter box. You can upload multiple files at once.
              </p>
            </div>

            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 font-black text-lg flex items-center justify-center">
                2
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Choose Output Format</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Select your target format: PNG (Lossless), JPG (Lightweight), WEBP (Web optimized), or ICO (Favicon).
              </p>
            </div>

            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 font-black text-lg flex items-center justify-center">
                3
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Click Convert & Download</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click the <strong className="text-gray-900 dark:text-white">&quot;Convert&quot;</strong> button to process images. Download files individually or grab all converted images in a single ZIP file.
              </p>
            </div>
          </div>
        </div>

        {/* KEY FEATURES */}
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 text-pink-600 dark:text-pink-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Features & Advantages</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Why Use ILoveFiles Image Converter?
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 max-w-2xl mx-auto font-normal">
              Engineered for lightning-fast image conversion while preserving HD image resolution.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl flex items-start gap-4 shadow-sm">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex-shrink-0">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1">100% Client-Side Privacy</h4>
                <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                  Your files never touch remote servers. Conversion runs completely inside your browser memory using Canvas APIs.
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl flex items-start gap-4 shadow-sm">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex-shrink-0">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1">Instant Batch Processing</h4>
                <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                  Convert dozens of photos in seconds with zero waiting times, no upload queues, and no speed limits.
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl flex items-start gap-4 shadow-sm">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex-shrink-0">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1">HD & 4K Image Resolution</h4>
                <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                  Convert high resolution photos, 4K wallpapers, and large 3000x3000px graphics without reducing visual quality.
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl flex items-start gap-4 shadow-sm">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex-shrink-0">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1">Multi-Format Flexibility</h4>
                <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                  Seamlessly convert between JPG, PNG, WEBP, ICO, and easily export images to PDF documents on demand.
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl flex items-start gap-4 shadow-sm">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex-shrink-0">
                <Archive className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1">Download as ZIP</h4>
                <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                  Export all converted photos at once in a neatly packaged ZIP archive with a single click.
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl flex items-start gap-4 shadow-sm">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex-shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1">Watermark Free & Free Download</h4>
                <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                  Enjoy clean converted images free of branding watermarks, restrictions, or hidden fees.
                </p>
              </div>
            </div>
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
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
              Everything you need to know about converting images on ILoveFiles.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <details 
                key={idx} 
                className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/40 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm"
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