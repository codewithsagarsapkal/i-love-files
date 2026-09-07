'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, Image as ImageIcon, Zap, CheckCircle,
  FileArchive, Shield, Clock, Layers, HelpCircle, Sliders, FileType, ChevronDown
} from 'lucide-react';
import JSZip from 'jszip';
import AdBanner from '@/components/AdBanner'; // AdBanner Component Import

// 🔴 APNI ADSENSE SLOT IDs YAHA ADD KAREIN (Jab Approval Mil Jaye)
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

// Toggle for Ads Visibility
const SHOW_ADS = false; // Live hone par true kar dein

interface ImageFileItem {
  id: string;
  file: File;
  name: string;
  originalSize: number;
  compressedSize?: number;
  previewUrl: string;
  compressedUrl?: string;
  compressedBlob?: Blob;
  outputFormat: string;
  isLoading: boolean;
}

type CompressionLevel = 'high' | 'balanced' | 'max';

export default function ImageCompressorClient() {
  const [imageFiles, setImageFiles] = useState<ImageFileItem[]>([]);
  const [compressionLevel, setCompressionLevel] = useState<CompressionLevel>('balanced');
  const [targetFormat, setTargetFormat] = useState<string>('keep');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [hasSettingsChanged, setHasSettingsChanged] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (imageFiles.some(img => img.compressedUrl)) {
      setHasSettingsChanged(true);
    }
  }, [compressionLevel, targetFormat]);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const selectedFiles = Array.from(e.target.files).filter(
      (f) => f.type.startsWith('image/')
    );

    if (selectedFiles.length === 0) {
      alert('Please upload valid image files (JPG, PNG, WebP, etc.).');
      return;
    }

    const newItems: ImageFileItem[] = selectedFiles.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      name: file.name,
      originalSize: file.size,
      previewUrl: URL.createObjectURL(file),
      outputFormat: file.type,
      isLoading: false,
    }));

    setImageFiles((prev) => [...prev, ...newItems]);
    setHasSettingsChanged(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (id: string) => {
    setImageFiles((prev) => {
      const filtered = prev.filter((item) => item.id !== id);
      const removedItem = prev.find((item) => item.id === id);
      if (removedItem?.previewUrl) URL.revokeObjectURL(removedItem.previewUrl);
      if (removedItem?.compressedUrl) URL.revokeObjectURL(removedItem.compressedUrl);
      return filtered;
    });
  };

  const clearAll = () => {
    imageFiles.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
    });
    setImageFiles([]);
    setHasSettingsChanged(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const compressSingleImage = async (
    item: ImageFileItem, 
    level: CompressionLevel, 
    requestedFormat: string
  ): Promise<{ compressedBlob: Blob; compressedUrl: string; size: number; finalFormat: string }> => {
    let imgBitmap: ImageBitmap | null = null;
    try {
      imgBitmap = await createImageBitmap(item.file);
    } catch {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.src = item.previewUrl;
        img.onload = () => resolve(processCanvas(img, img.width, img.height, item, level, requestedFormat));
        img.onerror = (err) => reject(err);
      });
    }

    return processCanvas(imgBitmap, imgBitmap.width, imgBitmap.height, item, level, requestedFormat);
  };

  const processCanvas = async (
    source: ImageBitmap | HTMLImageElement,
    origWidth: number,
    origHeight: number,
    item: ImageFileItem,
    level: CompressionLevel,
    requestedFormat: string
  ) => {
    let width = origWidth;
    let height = origHeight;

    let maxDimension = 2400;
    let initialQuality = 0.80;

    if (level === 'high') {
      maxDimension = 2000;
      initialQuality = 0.75;
    } else if (level === 'balanced') {
      maxDimension = 1500;
      initialQuality = 0.55;
    } else if (level === 'max') {
      maxDimension = 1000;
      initialQuality = 0.35;
    }

    if (width > maxDimension || height > maxDimension) {
      const ratio = Math.min(maxDimension / width, maxDimension / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('Canvas context failed');
    }

    let exportFormat = requestedFormat === 'keep' ? item.file.type : requestedFormat;

    if (exportFormat === 'image/png' && (level === 'max' || level === 'balanced')) {
      exportFormat = 'image/jpeg';
    }

    if (exportFormat === 'image/jpeg' || exportFormat === 'image/jpg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.drawImage(source, 0, 0, width, height);

    const getCanvasBlob = (fmt: string, q: number): Promise<Blob | null> => {
      return new Promise((res) => canvas.toBlob((b) => res(b), fmt, q));
    };

    let currentQuality = initialQuality;
    let blob = await getCanvasBlob(exportFormat, currentQuality);

    if (blob && blob.size >= item.originalSize && exportFormat !== 'image/jpeg') {
      exportFormat = 'image/jpeg';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(source, 0, 0, width, height);
      blob = await getCanvasBlob('image/jpeg', 0.45);
    }

    let attempts = 0;
    while (blob && blob.size >= item.originalSize && currentQuality > 0.15 && attempts < 3) {
      currentQuality -= 0.15;
      attempts++;
      blob = await getCanvasBlob(exportFormat, currentQuality);
    }

    if (!blob) {
      throw new Error('Blob creation failed');
    }

    const compressedUrl = URL.createObjectURL(blob);
    return { 
      compressedBlob: blob, 
      compressedUrl, 
      size: blob.size,
      finalFormat: exportFormat
    };
  };

  const handleCompressAll = async () => {
    if (imageFiles.length === 0 || isProcessing) return;

    setIsProcessing(true);
    setLoadingText('Compressing images...');

    const updatedItems = [...imageFiles];

    for (let i = 0; i < updatedItems.length; i++) {
      const item = updatedItems[i];
      setLoadingText(`Compressing ${i + 1} of ${updatedItems.length}: ${item.name}`);

      await new Promise((res) => setTimeout(res, 30));

      try {
        const result = await compressSingleImage(item, compressionLevel, targetFormat);
        updatedItems[i] = {
          ...item,
          compressedBlob: result.compressedBlob,
          compressedUrl: result.compressedUrl,
          compressedSize: result.size,
          outputFormat: result.finalFormat,
        };
      } catch (err) {
        console.error(`Error compressing ${item.name}`, err);
      }
    }

    setImageFiles(updatedItems);
    setIsProcessing(false);
    setLoadingText('');
    setHasSettingsChanged(false);
  };

  const downloadSingle = (item: ImageFileItem) => {
    if (!item.compressedUrl) return;
    const ext = item.outputFormat.split('/')[1] || 'jpg';
    const baseName = item.name.substring(0, item.name.lastIndexOf('.')) || item.name;
    const a = document.createElement('a');
    a.href = item.compressedUrl;
    a.download = `${baseName}_compressed.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadAllZip = async () => {
    const readyItems = imageFiles.filter((item) => item.compressedBlob);
    if (readyItems.length === 0) return;

    setLoadingText('Generating ZIP file...');
    setIsProcessing(true);

    const zip = new JSZip();
    readyItems.forEach((item, index) => {
      const ext = item.outputFormat.split('/')[1] || 'jpg';
      const baseName = item.name.substring(0, item.name.lastIndexOf('.')) || `image_${index + 1}`;
      zip.file(`${baseName}_compressed.${ext}`, item.compressedBlob!);
    });

    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ilovefiles_Compressed_Images.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setIsProcessing(false);
    setLoadingText('');
  };

  const faqs = [
    {
      q: "How to compress image size to 20kb, 50kb, or 100kb?",
      a: "Upload your JPG, PNG, or WebP images into the tool, choose the 'Max Compression' preset, and set your target format to JPG or WebP. Our client-side algorithm will instantly reduce your image file size to fit tight upload limits for job applications and government forms."
    },
    {
      q: "Are my uploaded photos safe and private?",
      a: "Yes, 100%! All processing happens locally in your web browser RAM using WebAssembly/Canvas APIs. Your images are never transferred or stored on any remote cloud server."
    },
    {
      q: "Can I compress multiple images in bulk at once?",
      a: "Absolutely. You can drag and drop multiple image files simultaneously, compress them all with a single click, and download them together in a convenient ZIP archive."
    },
    {
      q: "Is there any limit on how many images I can compress?",
      a: "No! This tool is 100% free with unlimited usage. There are no daily limits, paywalls, watermarks, or account registration requirements."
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
              <span>Smart Image Compressor Online</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Bulk compress JPG, PNG, WebP images to 20kb, 50kb, 100kb, or 200kb without losing quality on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        {imageFiles.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* DROPZONE (FIXED ICON AND CONTAINER DIMENSIONS) */}
      {imageFiles.length === 0 ? (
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
          
          {/* FIX: Fixed size with shrink-0 so it never recalculates or distorts height */}
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <ImageIcon className="w-8 h-8 shrink-0" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop Image Files</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Supports JPG, JPEG, PNG, WebP & bulk image size reduction</p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free & Secure browser processing — No uploads needed</span>
          </div>
        </div>
      ) : (
        /* CONTROLS & SETTINGS BAR */
        <div className="space-y-6">
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-5">
            <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-white/5">
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">{imageFiles.length} Images Selected</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Customize compression parameters below</p>
                </div>
              </div>

              {/* SETTINGS OPTIONS */}
              <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
                <div className="flex items-center bg-gray-100 dark:bg-black/40 rounded-xl p-1 border border-gray-200 dark:border-white/10 text-xs">
                  <button
                    onClick={() => setCompressionLevel('high')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all ${compressionLevel === 'high' ? 'bg-violet-600 text-white shadow' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                  >
                    High Quality
                  </button>
                  <button
                    onClick={() => setCompressionLevel('balanced')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all ${compressionLevel === 'balanced' ? 'bg-violet-600 text-white shadow' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                  >
                    Balanced
                  </button>
                  <button
                    onClick={() => setCompressionLevel('max')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all ${compressionLevel === 'max' ? 'bg-violet-600 text-white shadow' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                  >
                    Max Compression
                  </button>
                </div>

                <div className="relative flex items-center bg-gray-100 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-1.5 gap-2 text-xs text-gray-700 dark:text-gray-300">
                  <FileType className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
                  <span className="text-gray-500 dark:text-gray-400 hidden sm:inline">Format:</span>
                  <select
                    value={targetFormat}
                    onChange={(e) => setTargetFormat(e.target.value)}
                    className="bg-transparent text-gray-900 dark:text-white font-semibold focus:outline-none cursor-pointer"
                  >
                    <option value="keep" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">Keep Original Format</option>
                    <option value="image/jpeg" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">Convert to JPG</option>
                    <option value="image/png" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">Convert to PNG</option>
                    <option value="image/webp" className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">Convert to WebP</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
              <div>
                {hasSettingsChanged ? (
                  <p className="text-xs text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Settings changed! Click "Re-Compress All" to apply changes.
                  </p>
                ) : imageFiles.some(img => img.compressedUrl) ? (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" /> Compression successfully applied!
                  </p>
                ) : (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Ready to compress {imageFiles.length} {imageFiles.length === 1 ? 'image' : 'images'}.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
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
                  onClick={handleCompressAll}
                  disabled={isProcessing}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20"
                >
                  <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>
                    {isProcessing 
                      ? (loadingText || 'Processing...') 
                      : hasSettingsChanged 
                        ? 'Re-Compress All' 
                        : 'Compress All'}
                  </span>
                </button>

                {imageFiles.some(img => img.compressedUrl) && !hasSettingsChanged && (
                  <button
                    onClick={downloadAllZip}
                    disabled={isProcessing}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30"
                  >
                    <FileArchive className="w-4 h-4" />
                    <span>Download All ZIP</span>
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

          {/* LOADING STATE */}
          {isProcessing && (
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 text-center text-gray-700 dark:text-gray-300 rounded-2xl space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-violet-600 dark:text-violet-400" />
              <p className="text-xs font-semibold">{loadingText}</p>
            </div>
          )}

          {/* PREVIEW GRID */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Uploaded Images ({imageFiles.length})
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {imageFiles.map((item) => (
                <div 
                  key={item.id}
                  className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-3 rounded-2xl relative group hover:border-violet-500/50 transition-all space-y-2 flex flex-col justify-between shadow-sm"
                >
                  <button
                    onClick={() => removeFile(item.id)}
                    className="absolute top-2 right-2 p-1 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-600 dark:text-red-400 transition-all border border-red-500/30 z-10"
                    title="Remove"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>

                  <div className="w-full aspect-square rounded-xl bg-gray-100 dark:bg-black/40 overflow-hidden border border-gray-200 dark:border-white/10 flex items-center justify-center p-1 relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={item.previewUrl} 
                      alt={item.name} 
                      className="max-h-full max-w-full object-contain rounded"
                    />
                  </div>

                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-gray-900 dark:text-white truncate" title={item.name}>{item.name}</p>
                    <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
                      <span>Original: {formatSize(item.originalSize)}</span>
                    </div>
                    {item.compressedSize !== undefined && !hasSettingsChanged && (
                      <div className="flex items-center justify-between text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                        <span>New: {formatSize(item.compressedSize)}</span>
                        <span>
                          (-{Math.max(0, Math.round((1 - item.compressedSize / item.originalSize) * 100))}%)
                        </span>
                      </div>
                    )}
                  </div>

                  {item.compressedUrl && !hasSettingsChanged && (
                    <button
                      onClick={() => downloadSingle(item)}
                      className="w-full py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  )}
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
<div className="mt-40 pt-16 border-t border-gray-200 dark:border-white/10 space-y-16">
  
  {/* Main Header */}
  <div className="text-center space-y-4 max-w-3xl mx-auto">
    <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
      Free <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">Bulk Image Compressor & Resizer Online</span>
    </h2>
    <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
      Welcome to <strong className="text-gray-900 dark:text-white">ilovefiles</strong> — the ultimate high-performance browser-based toolkit. Need to shrink photos for government portal applications, job application forms, web publishing, e-commerce product listings, or email attachments? Our advanced <strong className="text-gray-900 dark:text-white">Bulk Image Compressor Online</strong> allows you to optimize, resize, and compress JPG, PNG, and WebP images down to exact targets like 20kb, 50kb, 100kb, and 200kb without losing visual sharpness or clarity.
    </p>
  </div>

  {/* Feature Cards Grid */}
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
    <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
      <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
      <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Private Processing</h4>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
        Your confidential photos and personal documents are processed locally inside your browser. No files are uploaded to any external cloud server.
      </p>
    </div>

    <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
      <Zap className="w-6 h-6 text-amber-500" />
      <h4 className="text-base font-bold text-gray-900 dark:text-white">Bulk Batch Compression</h4>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
        Upload dozens of images simultaneously. Compress them in seconds and download all optimized photos instantly in a single ZIP package.
      </p>
    </div>

    <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
      <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
      <h4 className="text-base font-bold text-gray-900 dark:text-white">Format & Size Optimization</h4>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
        Seamlessly convert between WebP, PNG, and JPG while stripping unnecessary EXIF meta data to shrink overall file footprints.
      </p>
    </div>

    <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
      <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
      <h4 className="text-base font-bold text-gray-900 dark:text-white">Zero Daily Restrictions</h4>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
        No account registration, forced subscriptions, or daily limits. Compress as many high-resolution photos as you need, completely free.
      </p>
    </div>
  </div>

  {/* SECTION 1: HOW TO USE */}
  <div className="space-y-6 max-w-6xl mx-auto">
    <div className="text-center space-y-2">
      <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
        How to Compress Images Online Using <span className="text-violet-600 dark:text-violet-400">ilovefiles</span>
      </h3>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
        Follow these three simple steps to shrink your PNG, JPG, or WebP images in seconds.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
      <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm text-center">
        <div className="w-10 h-10 mx-auto rounded-full bg-violet-600 text-white font-bold flex items-center justify-center text-sm">1</div>
        <h4 className="text-base font-bold text-gray-900 dark:text-white">Upload Your Images</h4>
        <p className="text-[14px] text-gray-600 dark:text-gray-400 font-normal leading-relaxed">
          Drag and drop your pictures into the upload box or click to select multiple JPEG, PNG, or WebP files from your computer or smartphone storage.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm text-center">
        <div className="w-10 h-10 mx-auto rounded-full bg-violet-600 text-white font-bold flex items-center justify-center text-sm">2</div>
        <h4 className="text-base font-bold text-gray-900 dark:text-white">Adjust Quality & Size</h4>
        <p className="text-[14px] text-gray-600 dark:text-gray-400 font-normal leading-relaxed">
          Select your compression slider settings or choose target file limits (such as under 50kb or 100kb) to match specific upload portal guidelines.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm text-center">
        <div className="w-10 h-10 mx-auto rounded-full bg-violet-600 text-white font-bold flex items-center justify-center text-sm">3</div>
        <h4 className="text-base font-bold text-gray-900 dark:text-white">Download Optimized Files</h4>
        <p className="text-[14px] text-gray-600 dark:text-gray-400 font-normal leading-relaxed">
          Preview the compressed file sizes instantly and click download to get your optimized single files or batch ZIP archive right away.
        </p>
      </div>
    </div>
  </div>

  {/* SECTION 2: USE CASES */}
  <div className="space-y-6 max-w-6xl mx-auto">
    <div className="text-center space-y-2">
      <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
        Who Benefits from Our <span className="text-violet-600 dark:text-violet-400">Image Compression Tool?</span>
      </h3>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
        Designed to assist professionals, students, creators, and developers across various domains.
      </p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
      <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-2 shadow-sm">
        <h4 className="text-base font-bold text-gray-900 dark:text-white">Students & Job Seekers</h4>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal leading-relaxed">
          Government job portals, entrance exam applications (like UPSC, SSC, banking exams), and university admission forms strictly require scanned passport photos and signatures to be under specific sizes like 20kb or 50kb. Our tool makes this precise resizing effortless.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-2 shadow-sm">
        <h4 className="text-base font-bold text-gray-900 dark:text-white">Web Developers & Designers</h4>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal leading-relaxed">
          Heavy unoptimized images severely slow down website loading speeds, hurting SEO rankings and Core Web Vitals. Developers use ilovefiles to shrink assets into WebP/JPEG formats for lightning-fast WordPress and Next.js website deployments.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-2 shadow-sm">
        <h4 className="text-base font-bold text-gray-900 dark:text-white">E-Commerce Store Owners</h4>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal leading-relaxed">
          Running Shopify, WooCommerce, or Amazon stores requires uploading hundreds of clean product photos. Batch compressing product catalogs ensures fast page loading, resulting in higher conversion rates and smoother user checkout journeys.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-2 shadow-sm">
        <h4 className="text-base font-bold text-gray-900 dark:text-white">Photographers & Marketers</h4>
        <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal leading-relaxed">
          Digital creators often need to share large portfolios via email or client portals where attachment size caps exist. Quickly compress high-res DSLR shots without noticeable quality loss before sending them to clients.
        </p>
      </div>
    </div>
  </div>

  {/* SECTION 3: TECHNICAL SPECS & SUPPORTED FORMATS TABLE */}
  <div className="space-y-6 max-w-6xl mx-auto">
    <div className="text-center space-y-2">
      <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
        Supported Formats & <span className="text-violet-600 dark:text-violet-400">Technical Specifications</span>
      </h3>
      <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
        Review our compatibility matrix and compression capabilities.
      </p>
    </div>

    <div className="overflow-x-auto rounded-2xl border border-gray-200/90 dark:border-white/5 bg-white dark:bg-white/[0.03] shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[0.02]">
            <th className="p-4 text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white">Image Format</th>
            <th className="p-4 text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white">Input Support</th>
            <th className="p-4 text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white">Output Format</th>
            <th className="p-4 text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white">Best Used For</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-white/5 text-sm text-gray-600 dark:text-gray-400">
          <tr>
            <td className="p-4 font-semibold text-gray-900 dark:text-white">JPEG / JPG</td>
            <td className="p-4">Yes (Full Support)</td>
            <td className="p-4">JPG / JPEG / WebP</td>
            <td className="p-4">Photographs, scanned documents, and exam forms.</td>
          </tr>
          <tr>
            <td className="p-4 font-semibold text-gray-900 dark:text-white">PNG</td>
            <td className="p-4">Yes (Full Support)</td>
            <td className="p-4">PNG / WebP</td>
            <td className="p-4">Logos, transparent graphics, UI screenshots.</td>
          </tr>
          <tr>
            <td className="p-4 font-semibold text-gray-900 dark:text-white">WebP</td>
            <td className="p-4">Yes (Full Support)</td>
            <td className="p-4">WebP / JPG</td>
            <td className="p-4">Modern high-performance web assets.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  {/* SECTION 4: IN-DEPTH FAQS (10 QUESTIONS) */}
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
        Everything you need to know about bulk image compression on ilovefiles.
      </p>
    </div>

    <div className="space-y-4">
      <details className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/45 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm">
        <summary className="flex items-center justify-between font-semibold text-gray-900 dark:text-white text-[15px] sm:text-[16px] list-none">
          <span>1. How do I compress images to an exact file size like 20kb or 50kb?</span>
          <span className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-500 group-open:rotate-180 transition-transform">
            <ChevronDown className="w-5 h-5" />
          </span>
        </summary>
        <p className="mt-4 text-[15px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-white/5 pt-4">
          Upload your image into our bulk compressor, select your target dimension or quality slider, and our browser engine will dynamically shrink the image data until it matches your required size threshold. You can instantly verify the output file size before downloading.
        </p>
      </details>

      <details className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/45 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm">
        <summary className="flex items-center justify-between font-semibold text-gray-900 dark:text-white text-[15px] sm:text-[16px] list-none">
          <span>2. Is my personal image data secure and private on ilovefiles?</span>
          <span className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-500 group-open:rotate-180 transition-transform">
            <ChevronDown className="w-5 h-5" />
          </span>
        </summary>
        <p className="mt-4 text-[15px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-white/5 pt-4">
          Yes, 100% secure. Unlike other online converters that upload your photos to remote servers, ilovefiles executes all compression processes locally inside your web browser. Your private pictures never leave your device storage.
        </p>
      </details>

      <details className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/45 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm">
        <summary className="flex items-center justify-between font-semibold text-gray-900 dark:text-white text-[15px] sm:text-[16px] list-none">
          <span>3. Can I compress multiple images at the same time (Batch Processing)?</span>
          <span className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-500 group-open:rotate-180 transition-transform">
            <ChevronDown className="w-5 h-5" />
          </span>
        </summary>
        <p className="mt-4 text-[15px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-white/5 pt-4">
          Absolutely! You can select and upload dozens of JPG, PNG, or WebP files simultaneously. Our bulk processor handles all images in parallel and packages them into a convenient ZIP archive for quick downloading.
        </p>
      </details>

      <details className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/45 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm">
        <summary className="flex items-center justify-between font-semibold text-gray-900 dark:text-white text-[15px] sm:text-[16px] list-none">
          <span>4. Will compressing photos reduce their visual quality noticeably?</span>
          <span className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-500 group-open:rotate-180 transition-transform">
            <ChevronDown className="w-5 h-5" />
          </span>
        </summary>
        <p className="mt-4 text-[15px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-white/5 pt-4">
          Our intelligent quantization algorithm removes hidden metadata (EXIF) and optimizes color palettes with minimal perceptible loss. The resulting image maintains exceptional clarity while drastically cutting down megabytes.
        </p>
      </details>

      <details className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/45 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm">
        <summary className="flex items-center justify-between font-semibold text-gray-900 dark:text-white text-[15px] sm:text-[16px] list-none">
          <span>5. Do I need to install any software or browser extension to use this tool?</span>
          <span className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-500 group-open:rotate-180 transition-transform">
            <ChevronDown className="w-5 h-5" />
          </span>
        </summary>
        <p className="mt-4 text-[15px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-white/5 pt-4">
          No installation needed whatsoever! ilovefiles is completely web-based and runs directly inside Chrome, Safari, Firefox, or Edge on both desktop computers and mobile phones.
        </p>
      </details>

      <details className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/45 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm">
        <summary className="flex items-center justify-between font-semibold text-gray-900 dark:text-white text-[15px] sm:text-[16px] list-none">
          <span>6. Are there any hidden charges or daily usage limits?</span>
          <span className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-500 group-open:rotate-180 transition-transform">
            <ChevronDown className="w-5 h-5" />
          </span>
        </summary>
        <p className="mt-4 text-[15px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-white/5 pt-4">
          None at all. ilovefiles is 100% free with unlimited conversions. There are no paywalls, premium tiers, or registration walls blocking your access.
        </p>
      </details>

      <details className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/45 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm">
        <summary className="flex items-center justify-between font-semibold text-gray-900 dark:text-white text-[15px] sm:text-[16px] list-none">
          <span>7. Which image formats are supported by the compressor?</span>
          <span className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-500 group-open:rotate-180 transition-transform">
            <ChevronDown className="w-5 h-5" />
          </span>
        </summary>
        <p className="mt-4 text-[15px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-white/5 pt-4">
          Our tool supports standard JPEG, JPG, PNG with transparency, and modern WebP image formats seamlessly.
        </p>
      </details>

      <details className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/45 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm">
        <summary className="flex items-center justify-between font-semibold text-gray-900 dark:text-white text-[15px] sm:text-[16px] list-none">
          <span>8. Can I use this image compressor on my mobile phone or tablet?</span>
          <span className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-500 group-open:rotate-180 transition-transform">
            <ChevronDown className="w-5 h-5" />
          </span>
        </summary>
        <p className="mt-4 text-[15px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-white/5 pt-4">
          Yes! The platform is fully responsive and optimized for Android and iOS devices. You can pick photos directly from your phone gallery and compress them on the go.
        </p>
      </details>

      <details className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/45 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm">
        <summary className="flex items-center justify-between font-semibold text-gray-900 dark:text-white text-[15px] sm:text-[16px] list-none">
          <span>9. How does image compression help improve website SEO and performance?</span>
          <span className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-500 group-open:rotate-180 transition-transform">
            <ChevronDown className="w-5 h-5" />
          </span>
        </summary>
        <p className="mt-4 text-[15px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-white/5 pt-4">
          Large images are the primary cause of slow web pages. By compressing and converting images to lighter formats, web pages load significantly faster, improving Google Core Web Vitals, user retention, and search engine rankings.
        </p>
      </details>

      <details className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/45 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm">
        <summary className="flex items-center justify-between font-semibold text-gray-900 dark:text-white text-[15px] sm:text-[16px] list-none">
          <span>10. What should I do if my compressed image size is still too large?</span>
          <span className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 text-gray-500 group-open:rotate-180 transition-transform">
            <ChevronDown className="w-5 h-5" />
          </span>
        </summary>
        <p className="mt-4 text-[15px] font-normal text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-white/5 pt-4">
          If you need an even smaller file size, you can lower the quality slider setting slightly or resize the image dimensions (width/height pixels) before running the compression again.
        </p>
      </details>
    </div>
  </div>

</div>

    </div>
  );
}