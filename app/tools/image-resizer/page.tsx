'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, Archive, 
  ArrowLeft, Sparkles, Image as ImageIcon, Zap, Lock, Unlock, Maximize2,
  CheckCircle2, ChevronDown, ShieldCheck, HelpCircle, FileImage, Layers
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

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

export default function ImageResizerPage() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [width, setWidth] = useState<number>(1080);
  const [height, setHeight] = useState<number>(1080);
  const [maintainAspect, setMaintainAspect] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<number>(1);
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const [isCheckingLimit, setIsCheckingLimit] = useState<boolean>(false);
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Universal Upgrade Modal States
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  // Formatting size
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Limit Check Logic
  const checkAndConsumeLimit = async (count: number = 1): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();

    // 1. Guest User Logic
    if (!user) {
      const GUEST_IMAGE_LIMIT = 10;
      const usage = parseInt(localStorage.getItem('ilovefiles_guest_image_usage') || '0', 10);
      
      if (usage >= GUEST_IMAGE_LIMIT) {
        setLimitMessage('Free guest limit reached. Please log in to continue.');
        setShowUpgradeModal(true);
        return false;
      }
      localStorage.setItem('ilovefiles_guest_image_usage', (usage + count).toString());
      return true;
    }

    // 2. Logged-in User Logic (API Check)
    try {
      const response = await fetch('/api/check-limit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, type: 'image', count }),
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
      return true; // Fail safe
    }
  };

  // Handle File Upload
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selectedFiles = Array.from(e.target.files);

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
        // Set default width/height based on first uploaded image
        const first = newImages[0];
        setWidth(first.originalWidth);
        setHeight(first.originalHeight);
        setAspectRatio(first.originalWidth / first.originalHeight);
      }
      setImages((prev) => [...prev, ...newImages]);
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

  // Resize All Images (Triggered ONLY by main "Resize Now" button)
  const processResizing = async () => {
    if (images.length === 0 || width <= 0 || height <= 0 || isResizing || isCheckingLimit) return;

    // 1. Limit Check Step
    setIsCheckingLimit(true);
    const canProceed = await checkAndConsumeLimit(images.length);
    if (!canProceed) {
      setIsCheckingLimit(false);
      return;
    }
    setIsCheckingLimit(false);

    // 2. Resize Execution Step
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

  // Dynamic JSZip Loader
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

  // ZIP Download
  const downloadAllAsZip = async () => {
    if (images.length === 0 || isZipping) return;
    setIsZipping(true);

    try {
      const JSZip = await loadJSZip();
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
      a.download = `ILoveFiles_Resized_Images.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(zipUrl);
    } catch (error) {
      alert('Failed to generate ZIP. Please download individually.');
    } finally {
      setIsZipping(false);
    }
  };

  // Remove single image item
  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  // Clear All
  const clearAll = () => {
    setImages([]);
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const faqs = [
    {
      question: "How to resize images online in KB, pixels, or CM on I Love Files?",
      answer: "Upload your photo into I Love Files Image Resizer, enter your custom dimensions in pixels or select scale percentages/social media presets, and click the 'Resize Now' button. You can adjust dimensions instantly for any photo or document."
    },
    {
      question: "Can I resize image to 20kb, 50kb, 100kb, or 200kb for official forms?",
      answer: "Yes! By scaling down pixel dimensions or applying smaller dimension values (e.g., 200x200 or 300x300 pixels), you can easily resize image to 20kb, 50kb, 100kb, or 200kb required for online registration, government portals, and exam applications."
    },
    {
      question: "Is bulk image resizer available on I Love Files?",
      answer: "Absolutely. I Love Files Simple Image Resizer allows you to batch upload multiple images at once and resize all of them simultaneously with a single click. Download all resized files individually or as a single ZIP folder."
    },
    {
      question: "Will image quality be lost after resizing pixels or dimensions?",
      answer: "No. Our pixel image resizer uses modern browser canvas rendering algorithms to maintain high color accuracy, clarity, and resolution balance without blurring your photos."
    },
    {
      question: "Why choose I Love Files over Adobe image resizer or Pi7 image resizer?",
      answer: "Unlike traditional converters or pi7/ip7 image resizers that upload files to slow server queues, I Love Files processes everything 100% locally inside your web browser. It is faster, free, unlimited, and totally private."
    },
    {
      question: "Are my uploaded photos safe and private?",
      answer: "Yes, 100% private and secure. Your images are never transmitted to any cloud server or third-party database. All processing happens entirely within your device browser memory."
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* HEADER & BACK BUTTON */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>Image Resizer</span>
              <Sparkles className="w-5 h-5 text-violet-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Resize photos in pixels, KB, CM, or social media presets instantly with zero quality loss.
            </p>
          </div>
        </div>

        {images.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-semibold hover:bg-red-500/25 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All Files</span>
          </button>
        )}
      </div>

      {/* UPLOAD AREA */}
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
            <p className="text-xs text-gray-400">Resize single or bulk photos instantly in KB, MB, CM & Pixels</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>100% Private Browser Resizing • Zero Server Upload</span>
          </div>
        </div>
      ) : (
        /* RESIZE SETTINGS PANEL */
        <div className="space-y-6">
          
          <div className="glass-card p-6 space-y-6">
            
            {/* DIMENSIONS & PRESETS GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* CUSTOM DIMENSIONS INPUT */}
              <div className="space-y-4">
                <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">
                  Custom Dimensions (Pixels / Dimensions)
                </label>
                
                <div className="flex items-center gap-3">
                  <div className="flex-1 space-y-1">
                    <span className="text-[10px] text-gray-400">Width (px)</span>
                    <input 
                      type="number"
                      value={width || ''}
                      onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-semibold text-white"
                      placeholder="Width"
                    />
                  </div>

                  <button 
                    onClick={() => setMaintainAspect(!maintainAspect)}
                    className={`p-3 rounded-xl border transition-all mt-4 ${
                      maintainAspect 
                        ? 'bg-violet-600 border-violet-500 text-white' 
                        : 'glass-card border-white/10 text-gray-400 hover:text-white'
                    }`}
                    title={maintainAspect ? "Aspect Ratio Locked" : "Aspect Ratio Unlocked"}
                  >
                    {maintainAspect ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                  </button>

                  <div className="flex-1 space-y-1">
                    <span className="text-[10px] text-gray-400">Height (px)</span>
                    <input 
                      type="number"
                      value={height || ''}
                      onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm font-semibold text-white"
                      placeholder="Height"
                    />
                  </div>
                </div>

                {/* SCALE PERCENTAGE SHORTCUTS */}
                <div className="space-y-1 pt-2">
                  <span className="text-[10px] text-gray-400">Quick Scale Percentage:</span>
                  <div className="flex gap-2">
                    {[0.25, 0.5, 0.75, 2].map((scale) => (
                      <button
                        key={scale}
                        onClick={() => applyPercentage(scale)}
                        className="px-3 py-1.5 rounded-lg glass-card hover:bg-white/10 text-xs font-semibold text-gray-300 border border-white/10"
                      >
                        {scale * 100}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* SOCIAL MEDIA PRESETS */}
              <div className="space-y-4">
                <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">
                  Social Media Presets
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-2 gap-2">
                  <button
                    onClick={() => applyPreset(1080, 1080)}
                    className="p-2.5 rounded-xl glass-card hover:bg-white/10 border border-white/10 text-left text-xs space-y-0.5"
                  >
                    <div className="font-semibold text-white">Instagram Post</div>
                    <div className="text-[10px] text-gray-400">1080 × 1080 (1:1)</div>
                  </button>

                  <button
                    onClick={() => applyPreset(1080, 1920)}
                    className="p-2.5 rounded-xl glass-card hover:bg-white/10 border border-white/10 text-left text-xs space-y-0.5"
                  >
                    <div className="font-semibold text-white">Instagram Story / Reel</div>
                    <div className="text-[10px] text-gray-400">1080 × 1920 (9:16)</div>
                  </button>

                  <button
                    onClick={() => applyPreset(1280, 720)}
                    className="p-2.5 rounded-xl glass-card hover:bg-white/10 border border-white/10 text-left text-xs space-y-0.5"
                  >
                    <div className="font-semibold text-white">YouTube Thumbnail</div>
                    <div className="text-[10px] text-gray-400">1280 × 720 (16:9)</div>
                  </button>

                  <button
                    onClick={() => applyPreset(1200, 675)}
                    className="p-2.5 rounded-xl glass-card hover:bg-white/10 border border-white/10 text-left text-xs space-y-0.5"
                  >
                    <div className="font-semibold text-white">Twitter / X Post</div>
                    <div className="text-[10px] text-gray-400">1200 × 675 (16:9)</div>
                  </button>
                </div>
              </div>

            </div>

            {/* ACTION BUTTON */}
            <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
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

              {/* MAIN RESIZE BUTTON */}
              <button
                onClick={processResizing}
                disabled={isResizing || isCheckingLimit || images.length === 0}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-all duration-300 ease-in-out active:scale-95 disabled:active:scale-100 flex items-center gap-2 disabled:opacity-50 shadow-md shadow-violet-600/30"
              >
                <RefreshCw className={`w-4 h-4 ${(isResizing || isCheckingLimit) ? 'animate-spin' : ''}`} />
                <span>{(isResizing || isCheckingLimit) ? 'Resizing...' : 'Resize Now'}</span>
              </button>
            </div>

          </div>

          {/* BULK ZIP DOWNLOAD HEADER */}
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Maximize2 className="w-5 h-5 text-violet-400" />
              <span>Images List ({images.length})</span>
            </h2>

            <button
              onClick={downloadAllAsZip}
              disabled={isZipping || images.some(img => !img.resizedUrl)}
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
                    Original: <span className="text-gray-300 font-medium">{img.originalWidth} × {img.originalHeight}px</span> ({formatSize(img.originalSize)})
                  </p>
                </div>

                {/* Status & Action */}
                <div className="pt-2 border-t border-white/5">
                  {img.isProcessing ? (
                    <div className="flex items-center justify-center gap-1.5 py-1 text-[11px] text-violet-400 animate-pulse">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Resizing...</span>
                    </div>
                  ) : img.resizedWidth ? (
                    <div className="space-y-2">
                      <div className="flex flex-col text-[11px]">
                        <span className="text-emerald-400 font-bold">
                          Resized: {img.resizedWidth} × {img.resizedHeight}px
                        </span>
                        <span className="text-gray-400">
                          File Size: {formatSize(img.resizedSize || 0)}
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
                      Ready to resize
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
            <span>Fast & Free Online Photo Size & Dimension Resizer</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            Free Online Image Resizer in KB, MB, CM & Pixels - I Love Files
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Resize image to 20kb, 50kb, 100kb, or 200kb for government forms, social media posts, and online portals. <strong className="text-white">I Love Files Image Resizer</strong> works directly in your web browser with zero server uploads.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {[
              'image resizer in kb',
              'resize image to 20kb',
              'image resizer 50kb',
              'image resizer 100kb',
              'image resizer 200kb',
              'image resizer in mb',
              'image resizer in cm',
              'image resizer in pixels',
              'simple image resizer',
              'bulk image resizer',
              'pi7 image resize',
              'ip7 image resizer',
              'adobe image resizer',
              'ai image resizer',
              'image dimension resizer',
              'i love files image resizer'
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
              <span>Easy Steps</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              How to Resize Images on I Love Files
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 max-w-2xl mx-auto">
              Change photo dimensions or reduce file size in KB in 3 simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-300 font-black text-lg flex items-center justify-center">
                1
              </div>
              <h3 className="text-base font-bold text-white">Upload Your Images</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click or drag & drop single or multiple photos (JPG, PNG, WebP) into the bulk image resizer upload dropzone.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-300 font-black text-lg flex items-center justify-center">
                2
              </div>
              <h3 className="text-base font-bold text-white">Set Target Dimensions</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Enter your desired pixel width/height, choose scale percentages, or click social presets (Instagram, YouTube, Twitter).
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-300 font-black text-lg flex items-center justify-center">
                3
              </div>
              <h3 className="text-base font-bold text-white">Click Resize Now & Download</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click the <strong className="text-white">&quot;Resize Now&quot;</strong> button. Download individual images or get all resized photos in one ZIP archive.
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
              Why Use I Love Files Simple Image Resizer?
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 max-w-2xl mx-auto">
              Engineered for fast, reliable, and secure photo dimension and size adjustments.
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
                  Your photos are resized entirely inside your browser memory. Files are never uploaded to cloud servers or stored online.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Instant Bulk Resizing</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Resize dozens of photos in seconds. Process batch images without waiting for server queues or download delays.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Target KB & Pixel Control</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Easily resize image to 20kb, 50kb, 100kb, or 200kb by setting accurate pixel dimensions and aspect ratios.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Social Media Aspect Ratios</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  One-click presets for Instagram posts (1:1), Instagram stories (9:16), YouTube thumbnails (16:9), and Twitter cards.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <Archive className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Bulk ZIP Download</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Download all your resized photos together in a structured ZIP folder with custom formatted file names.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Free & Watermark-Free</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Enjoy clean resized photos free from watermarks, forced signups, or hidden subscription costs.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. IN-DEPTH SEO ARTICLE SECTION */}
        <div className="glass-card p-8 rounded-3xl space-y-6 border border-white/10 leading-relaxed text-xs sm:text-sm text-gray-300">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            The Ultimate Online Photo Size & Image Dimension Resizer by I Love Files
          </h2>
          <p>
            Finding a reliable <strong className="text-white">image resizer online</strong> that doesn&apos;t compromise image quality or require slow server uploads can be challenging. Whether you are looking for an <strong className="text-white">adobe image resizer</strong> alternative, a quick <strong className="text-white">pi7 image resize</strong> replacement, or a <strong className="text-white">simple image resizer in kb</strong>, <strong className="text-white">I Love Files Image Resizer</strong> delivers instant results.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4">
            <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
              <h3 className="text-base font-bold text-violet-300">Resize Image to 20kb, 50kb, 100kb, 200kb & MB</h3>
              <p className="text-xs text-gray-400">
                Many online job portals, government registration forms, passport photo applications, and university exam sites require candidates to submit photos within strict file limits (such as <strong className="text-gray-200">resize image to 20kb, image resizer 50kb, 100kb, or 200kb</strong>). By adjusting pixel dimensions and scale percentages, our <strong className="text-gray-200">image size resizer</strong> helps you reach exact file target sizes seamlessly.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
              <h3 className="text-base font-bold text-violet-300">Image Pixel Resizer & Dimension Control</h3>
              <p className="text-xs text-gray-400">
                Need to convert photo dimensions in pixels, cm, or inches? Our <strong className="text-gray-200">pixel image resizer</strong> allows locked or unlocked aspect ratio control. Scale photos down or upscale resolution easily with browser-native high precision rendering.
              </p>
            </div>
          </div>

          <p>
            With support for bulk image resizing and instant ZIP downloads, <strong className="text-white">I Love Files</strong> provides a privacy-first, ultra-fast <strong className="text-white">photo image resizer</strong> suited for web developers, content creators, students, and professionals alike.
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
              Find quick answers regarding image resizing on I Love Files.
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