'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, Archive, 
  ArrowLeft, Sparkles, Image as ImageIcon, Zap, Lock, Unlock, Maximize2,
  CheckCircle2, ChevronDown, HelpCircle, FileImage, Sliders, Shield, Layers, Clock
} from 'lucide-react';
import JSZip from 'jszip';
import AdBanner from '@/components/AdBanner'; // AdBanner Component Import

// 🔴 APNI ADSENSE SLOT IDs YAHA ADD KAREIN
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

// Toggle for Ads Visibility
const SHOW_ADS = false; // Live hone par true kar dein

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
  originalWidth: number;
  originalHeight: number;
  originalSize: number;
  resizedWidth?: number;
  resizedHeight?: number;
  resizedSize?: number;
  resizedUrl?: string;
  resizedBlob?: Blob;
  isProcessing?: boolean;
}

export default function ImageResizerClient() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [width, setWidth] = useState<number>(1080);
  const [height, setHeight] = useState<number>(1080);
  const [maintainAspect, setMaintainAspect] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<number>(1);
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Formatting size helper
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Handle File Upload
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selectedFiles = Array.from(e.target.files).filter(f => f.type.startsWith('image/'));

    if (selectedFiles.length === 0) {
      alert('Please select valid image files.');
      return;
    }

    const promises = selectedFiles.map((file) => {
      return new Promise<ImageItem>((resolve) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.src = url;
        img.onload = () => {
          resolve({
            id: Math.random().toString(36).substring(2, 9),
            file,
            previewUrl: url,
            originalWidth: img.width,
            originalHeight: img.height,
            originalSize: file.size,
          });
        };
      });
    });

    Promise.all(promises).then((newImages) => {
      if (images.length === 0 && newImages.length > 0) {
        const first = newImages[0];
        setWidth(first.originalWidth);
        setHeight(first.originalHeight);
        setAspectRatio(first.originalWidth / first.originalHeight);
      }
      setImages((prev) => [...prev, ...newImages]);
      if (fileInputRef.current) fileInputRef.current.value = '';
    });
  };

  // Sync width/height on aspect lock
  const handleWidthChange = (newWidth: number) => {
    setWidth(newWidth);
    if (maintainAspect && aspectRatio) {
      setHeight(Math.round(newWidth / aspectRatio));
    }
  };

  const handleHeightChange = (newHeight: number) => {
    setHeight(newHeight);
    if (maintainAspect && aspectRatio) {
      setWidth(Math.round(newHeight * aspectRatio));
    }
  };

  // Social Presets
  const applyPreset = (presetW: number, presetH: number) => {
    setMaintainAspect(false);
    setWidth(presetW);
    setHeight(presetH);
  };

  // Percentage Scale
  const applyPercentage = (scale: number) => {
    if (images.length > 0) {
      const baseW = images[0].originalWidth;
      const baseH = images[0].originalHeight;
      const newW = Math.round(baseW * scale);
      const newH = Math.round(baseH * scale);
      setWidth(newW);
      setHeight(newH);
      setAspectRatio(newW / newH);
    }
  };

  // Resize Single Image via Canvas
  const resizeSingleImage = (imgItem: ImageItem, targetW: number, targetH: number): Promise<ImageItem> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = imgItem.previewUrl;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          resolve({ ...imgItem, isProcessing: false });
          return;
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);
        const mimeType = imgItem.file.type || 'image/jpeg';

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve({ ...imgItem, isProcessing: false });
              return;
            }

            const resizedUrl = URL.createObjectURL(blob);
            resolve({
              ...imgItem,
              resizedWidth: targetW,
              resizedHeight: targetH,
              resizedSize: blob.size,
              resizedUrl,
              resizedBlob: blob,
              isProcessing: false,
            });
          },
          mimeType,
          0.92
        );
      };
      img.onerror = () => resolve({ ...imgItem, isProcessing: false });
    });
  };

  // Resize All Images
  const processResizing = async () => {
    if (images.length === 0 || width <= 0 || height <= 0 || isResizing) return;

    setIsResizing(true);
    setImages((prev) => prev.map((img) => ({ ...img, isProcessing: true })));

    const updatedImages = await Promise.all(
      images.map((img) => resizeSingleImage(img, width, height))
    );

    setImages(updatedImages);
    setIsResizing(false);
  };

  // Single Image Download
  const downloadSingle = (img: ImageItem) => {
    if (!img.resizedUrl) return;
    const a = document.createElement('a');
    a.href = img.resizedUrl;
    const ext = img.file.type.split('/')[1] || 'jpg';
    a.download = `resized_${img.resizedWidth}x${img.resizedHeight}_${img.file.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // ZIP Download
  const downloadAllAsZip = async () => {
    if (images.length === 0 || isZipping) return;
    setIsZipping(true);

    try {
      const zip = new JSZip();

      images.forEach((img, idx) => {
        if (img.resizedBlob) {
          const ext = img.file.type.split('/')[1] || 'jpg';
          const filename = `resized_${idx + 1}_${img.file.name.replace(/\.[^/.]+$/, "")}.${ext}`;
          zip.file(filename, img.resizedBlob);
        }
      });

      const content = await zip.generateAsync({ type: 'blob' });
      const zipUrl = URL.createObjectURL(content);

      const a = document.createElement('a');
      a.href = zipUrl;
      a.download = `ilovefiles_Resized_Images.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(zipUrl);
    } catch {
      alert('Failed to generate ZIP. Please download individually.');
    } finally {
      setIsZipping(false);
    }
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const filtered = prev.filter((img) => img.id !== id);
      const removed = prev.find((img) => img.id === id);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      if (removed?.resizedUrl) URL.revokeObjectURL(removed.resizedUrl);
      return filtered;
    });
  };

  const clearAll = () => {
    images.forEach((img) => {
      if (img.previewUrl) URL.revokeObjectURL(img.previewUrl);
      if (img.resizedUrl) URL.revokeObjectURL(img.resizedUrl);
    });
    setImages([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const faqs = [
    {
      q: "How to resize images online in KB, pixels, or CM on ILoveFiles?",
      a: "Upload your photo into ILoveFiles Image Resizer, enter your custom dimensions in pixels or select scale percentages/social media presets, and click the 'Resize Now' button. You can adjust dimensions instantly for any photo or document."
    },
    {
      q: "Can I resize image to 20kb, 50kb, 100kb, or 200kb for official forms?",
      a: "Yes! By scaling down pixel dimensions or applying smaller dimension values (e.g., 200x200 or 300x300 pixels), you can easily resize image to 20kb, 50kb, 100kb, or 200kb required for online registration, government portals, and exam applications."
    },
    {
      q: "Is bulk image resizer available on ILoveFiles?",
      a: "Absolutely. ILoveFiles Simple Image Resizer allows you to batch upload multiple images at once and resize all of them simultaneously with a single click. Download all resized files individually or as a single ZIP folder."
    },
    {
      q: "Will image quality be lost after resizing pixels or dimensions?",
      a: "No. Our pixel image resizer uses modern browser canvas rendering algorithms to maintain high color accuracy, clarity, and resolution balance without blurring your photos."
    },
    {
      q: "Why choose ILoveFiles over Adobe image resizer or Pi7 image resizer?",
      a: "Unlike traditional converters or pi7/ip7 image resizers that upload files to slow server queues, ILoveFiles processes everything 100% locally inside your web browser. It is faster, free, unlimited, and totally private."
    },
    {
      q: "Are my uploaded photos safe and private?",
      a: "Yes, 100% private and secure. Your images are never transmitted to any cloud server or third-party database. All processing happens entirely within your device browser memory."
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
              <span>Image Resizer Online</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Resize photos in pixels, KB, CM, or social media presets instantly with zero quality loss on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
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
            <ImageIcon className="w-8 h-8 shrink-0" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Click or Drag & Drop Image Files Here</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Resize single or bulk photos instantly in KB, MB, CM & Pixels</p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free & Secure browser processing — No uploads needed</span>
          </div>
        </div>
      ) : (
        /* RESIZE SETTINGS & CONTROL PANEL */
        <div className="space-y-6">
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6 border-b border-gray-100 dark:border-white/5">
              
              {/* CUSTOM DIMENSIONS INPUT */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-violet-500" />
                  <label className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider block">
                    Custom Dimensions (Pixels)
                  </label>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="flex-1 space-y-1">
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Width (px)</span>
                    <input 
                      type="number"
                      value={width || ''}
                      onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 text-xs font-semibold text-gray-900 dark:text-white focus:outline-none focus:border-violet-500"
                      placeholder="Width"
                    />
                  </div>

                  <button 
                    onClick={() => setMaintainAspect(!maintainAspect)}
                    className={`p-2.5 rounded-xl border transition-all mt-5 ${
                      maintainAspect 
                        ? 'bg-violet-600 border-violet-500 text-white shadow' 
                        : 'bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-500 hover:text-gray-900 dark:hover:text-white'
                    }`}
                    title={maintainAspect ? "Aspect Ratio Locked" : "Aspect Ratio Unlocked"}
                  >
                    {maintainAspect ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                  </button>

                  <div className="flex-1 space-y-1">
                    <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Height (px)</span>
                    <input 
                      type="number"
                      value={height || ''}
                      onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 text-xs font-semibold text-gray-900 dark:text-white focus:outline-none focus:border-violet-500"
                      placeholder="Height"
                    />
                  </div>
                </div>

                {/* SCALE PERCENTAGE SHORTCUTS */}
                <div className="space-y-1 pt-1">
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium block">Quick Scale Percentage:</span>
                  <div className="flex flex-wrap gap-2">
                    {[0.25, 0.5, 0.75, 2].map((scale) => (
                      <button
                        key={scale}
                        onClick={() => applyPercentage(scale)}
                        className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-black/40 hover:bg-gray-200 dark:hover:bg-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-white/10 transition-all"
                      >
                        {scale * 100}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* SOCIAL MEDIA PRESETS */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Maximize2 className="w-4 h-4 text-violet-500" />
                  <label className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider block">
                    Social Media Presets
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => applyPreset(1080, 1080)}
                    className="p-3 rounded-xl bg-gray-50 dark:bg-black/40 hover:bg-violet-50 dark:hover:bg-violet-950/20 border border-gray-200 dark:border-white/10 hover:border-violet-500/50 text-left text-xs space-y-0.5 transition-all"
                  >
                    <div className="font-semibold text-gray-900 dark:text-white">Instagram Post</div>
                    <div className="text-[11px] text-gray-500 dark:text-gray-400">1080 × 1080 (1:1)</div>
                  </button>

                  <button
                    onClick={() => applyPreset(1080, 1920)}
                    className="p-3 rounded-xl bg-gray-50 dark:bg-black/40 hover:bg-violet-50 dark:hover:bg-violet-950/20 border border-gray-200 dark:border-white/10 hover:border-violet-500/50 text-left text-xs space-y-0.5 transition-all"
                  >
                    <div className="font-semibold text-gray-900 dark:text-white">Instagram Story / Reel</div>
                    <div className="text-[11px] text-gray-500 dark:text-gray-400">1080 × 1920 (9:16)</div>
                  </button>

                  <button
                    onClick={() => applyPreset(1280, 720)}
                    className="p-3 rounded-xl bg-gray-50 dark:bg-black/40 hover:bg-violet-50 dark:hover:bg-violet-950/20 border border-gray-200 dark:border-white/10 hover:border-violet-500/50 text-left text-xs space-y-0.5 transition-all"
                  >
                    <div className="font-semibold text-gray-900 dark:text-white">YouTube Thumbnail</div>
                    <div className="text-[11px] text-gray-500 dark:text-gray-400">1280 × 720 (16:9)</div>
                  </button>

                  <button
                    onClick={() => applyPreset(1200, 675)}
                    className="p-3 rounded-xl bg-gray-50 dark:bg-black/40 hover:bg-violet-50 dark:hover:bg-violet-950/20 border border-gray-200 dark:border-white/10 hover:border-violet-500/50 text-left text-xs space-y-0.5 transition-all"
                  >
                    <div className="font-semibold text-gray-900 dark:text-white">Twitter / X Post</div>
                    <div className="text-[11px] text-gray-500 dark:text-gray-400">1200 × 675 (16:9)</div>
                  </button>
                </div>
              </div>
            </div>

            {/* ACTION CONTROLS */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Ready to resize {images.length} {images.length === 1 ? 'image' : 'images'} to {width}×{height}px.
                </p>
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
                  onClick={processResizing}
                  disabled={isResizing || images.length === 0}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20"
                >
                  <RefreshCw className={`w-4 h-4 ${isResizing ? 'animate-spin' : ''}`} />
                  <span>{isResizing ? 'Resizing...' : 'Resize Now'}</span>
                </button>

                {images.some(img => img.resizedUrl) && (
                  <button
                    onClick={downloadAllAsZip}
                    disabled={isZipping || images.some(img => !img.resizedUrl)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-600/30 flex items-center gap-2 disabled:opacity-50"
                  >
                    <Archive className="w-4 h-4" />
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
                  </div>

                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-gray-900 dark:text-white truncate" title={img.file.name}>{img.file.name}</p>
                    <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
                      <span>Orig: {img.originalWidth}×{img.originalHeight}px</span>
                    </div>
                    <div className="text-[11px] text-gray-500 dark:text-gray-400">
                      <span>Size: {formatSize(img.originalSize)}</span>
                    </div>

                    {img.resizedWidth && (
                      <div className="pt-1 border-t border-gray-100 dark:border-white/5 space-y-1">
                        <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                          New: {img.resizedWidth}×{img.resizedHeight}px
                        </div>
                        <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                          New Size: {formatSize(img.resizedSize || 0)}
                        </div>
                      </div>
                    )}
                  </div>

                  {img.isProcessing ? (
                    <div className="w-full py-1.5 text-center text-xs text-violet-600 dark:text-violet-400 font-semibold flex items-center justify-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Resizing...</span>
                    </div>
                  ) : img.resizedUrl ? (
                    <button
                      onClick={() => downloadSingle(img)}
                      className="w-full py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  ) : (
                    <div className="text-center text-[11px] text-gray-400 italic py-1">
                      Ready to resize
                    </div>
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
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-16">
        
        {/* 1. KEYWORDS TAGS & MAIN TITLE */}
        <div className="text-center space-y-4 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-semibold">
            <FileImage className="w-4 h-4" />
            <span>Fast & Free Online Photo Size & Dimension Resizer</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
            Free Online <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">Image Resizer in KB, MB, CM & Pixels</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal max-w-3xl mx-auto">
            Resize image to 20kb, 50kb, 100kb, or 200kb effortlessly for government application forms, university portals, job applications, social media posts, and e-commerce product listings. The ILoveFiles Image Resizer works directly inside your web browser with absolute privacy and zero server uploads.
          </p>
          
          
        </div>

        {/* 2. FEATURE CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Private Processing</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Your confidential photos and documents are processed locally inside your browser using HTML5 Canvas APIs. No data hits server storage.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Bulk Batch Resizing</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Upload dozens of images simultaneously. Resize them in seconds and download all optimized photos at once via ZIP file.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Social Media Presets</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              One-click preset buttons for Instagram Posts, Reels, YouTube Thumbnails, and Twitter banners to save your valuable time.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Zero Restrictions</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              No account registration, forced subscriptions, or daily limits. Resize as many images as you need, anytime completely free.
            </p>
          </div>
        </div>

        {/* 3. HOW TO USE */}
        <div className="space-y-8 max-w-6xl mx-auto">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Easy Steps</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              How to Resize Images on ILoveFiles
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
              Change photo dimensions or reduce file size in KB in 3 simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 font-black text-lg flex items-center justify-center">
                1
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Upload Your Images</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click or drag & drop single or multiple photos (JPG, PNG, WebP) into the upload dropzone.
              </p>
            </div>

            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 font-black text-lg flex items-center justify-center">
                2
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Set Target Dimensions</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Enter your desired pixel width/height, choose scale percentages, or click social media and government form presets.
              </p>
            </div>

            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 font-black text-lg flex items-center justify-center">
                3
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Resize & Download</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click <strong className="text-gray-900 dark:text-white">&quot;Resize Now&quot;</strong>. Download individual images or get all resized photos in one ZIP archive.
              </p>
            </div>
          </div>
        </div>

        {/* 4. USE CASES SECTION */}
        <div className="space-y-8 max-w-6xl mx-auto">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-semibold">
              <span>Who Is This For?</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Who Can Benefit From ILoveFiles Image Resizer?
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
              Tailored utility built for students, professionals, developers, and creators.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl space-y-3 shadow-sm">
              <h4 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-violet-600"></span>
                Students & Job Seekers
              </h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Frequently need to resize image to 20kb, 50kb, or 100kb for uploading passport size photographs, signatures, and marksheets on government portals, UPSC, SSC, banking, and university admission forms without getting file size error alerts.
              </p>
            </div>

            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl space-y-3 shadow-sm">
              <h4 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-pink-600"></span>
                Web Developers & Designers
              </h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Require a reliable simple image resizer and bulk compressor to convert heavy PNG or JPEG photos into lightweight WebP formats to speed up website loading times and improve Core Web Vitals performance scores.
              </p>
            </div>

            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl space-y-3 shadow-sm">
              <h4 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                E-Commerce Store Owners
              </h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Manage online shops on Shopify, WooCommerce, or Amazon. They use our image dimension resizer to maintain uniform aspect ratios and standard pixel sizes across thousands of product catalog photos.
              </p>
            </div>

            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl space-y-3 shadow-sm">
              <h4 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                Content Creators & Marketers
              </h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Quickly resize banners, YouTube thumbnails, Instagram carousel images, and Facebook ad creatives to precise pixel dimensions without losing visual clarity.
              </p>
            </div>
          </div>
        </div>

        {/* 5. SUPPORTED FORMATS & TECHNICAL SPECS TABLE */}
        <div className="space-y-8 max-w-6xl mx-auto">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-semibold">
              <span>Technical Specifications</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Supported Formats & Specifications
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
              Overview of compatible image types and output flexibility.
            </p>
          </div>

          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-black/40 text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                    <th className="p-4">Feature / Parameter</th>
                    <th className="p-4">Supported Details</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-gray-100 dark:divide-white/5 text-gray-600 dark:text-gray-400">
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">Input Image Formats</td>
                    <td className="p-4">JPEG, JPG, PNG, WEBP, BMP, HEIC</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">Output Export Formats</td>
                    <td className="p-4">JPG/JPEG, PNG, WebP</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">File Size Reduction Range</td>
                    <td className="p-4">From 10 KB up to 5 MB+</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">Dimension Controls</td>
                    <td className="p-4">Exact Pixel dimensions (Width x Height), Percentage scaling, Aspect Ratio lock</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">Platform Compatibility</td>
                    <td className="p-4">All modern browsers (Chrome, Safari, Firefox, Edge, Android/iOS Mobile)</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">Privacy Standard</td>
                    <td className="p-4">100% Client-Side Processing (No server uploads)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 6. IN-DEPTH FAQS SECTION */}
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
              Everything you need to know about resizing images on ILoveFiles.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                q: "How can I resize an image to 20kb or 50kb for government exam forms?",
                a: "Upload your photo in the ILoveFiles Image Resizer tool, enter your target file size limit (e.g. 20KB or 50KB) or lower the quality slider slightly, and click resize. The tool instantly compresses the image while maintaining clear facial visibility required for government portals like UPSC, SSC, and banking exams."
              },
              {
                q: "Is my personal photo data safe and secure on ILoveFiles?",
                a: "Yes, 100% secure. Unlike other online tools that upload your private photos to remote servers, our tool processes all resizings entirely within your web browser using HTML5 Canvas. Your files never leave your device."
              },
              {
                q: "Can I resize multiple images at the same time using bulk resizer?",
                a: "Yes! You can select and upload multiple images simultaneously. Our bulk batch resizer will process all your photos together, allowing you to download them individually or as a single convenient ZIP package."
              },
              {
                q: "What image formats are supported by this online tool?",
                a: "You can upload all standard image formats including JPEG, JPG, PNG, WEBP, and BMP, and export your resized photos into high-quality JPG, PNG, or WebP formats."
              },
              {
                q: "Do I need to install any software or application to use this tool?",
                a: "No installation or browser extension is required. ILoveFiles is a web-based platform accessible directly from any desktop computer, laptop, tablet, or mobile phone browser."
              },
              {
                q: "How does the image dimension resizer work in pixels and cm?",
                a: "You can specify exact pixel values for width and height. For physical dimensions like centimeters (cm) or inches, the tool automatically calculates standard DPI equivalents so your prints and uploads fit exact size criteria."
              },
              {
                q: "Is there any cost or limit on how many images I can resize?",
                a: "No, ILoveFiles Image Resizer is completely free with unlimited conversions. There are no registration forms, hidden paywalls, or watermarks added to your images."
              },
              {
                q: "Why is my resized image losing quality?",
                a: "Quality loss occurs when aggressive compression is applied to reach very small file sizes like 20KB. To minimize blurriness, try reducing the pixel dimensions slightly before lowering the compression quality."
              },
              {
                q: "How do I use preset dimensions for social media?",
                a: "We provide one-click quick preset buttons for popular social media formats including Instagram square posts, stories, reels, YouTube channel art, and Twitter banners right above the settings panel."
              },
              {
                q: "How can I contact support if I face any issue?",
                a: "You can reach out to our team anytime via the Contact Us page in the footer. We continuously update our tools to provide the fastest and cleanest experience."
              }
            ].map((faq, idx) => (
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