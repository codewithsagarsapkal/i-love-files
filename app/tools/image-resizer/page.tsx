'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, Archive, 
  ArrowLeft, Sparkles, Image as ImageIcon, Zap, Lock, Unlock, Maximize2 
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

  // Resize All Images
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
      a.download = `MediaCraft_Resized_Images.zip`;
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

  // Clear All
  const clearAll = () => {
    setImages([]);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* HEADER & BACK BUTTON */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
              Resize photos by custom dimensions, percentage, or social media presets.
            </p>
          </div>
        </div>

        {images.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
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
            <p className="text-xs text-gray-400">Resize single or batch photos instantly in high definition</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>Runs 100% locally on your machine</span>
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
                  Custom Dimensions (Pixels)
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

              <button
                onClick={processResizing}
                disabled={isResizing || isCheckingLimit || images.length === 0}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/30"
              >
                <RefreshCw className={`w-4 h-4 ${(isResizing || isCheckingLimit) ? 'animate-spin' : ''}`} />
                <span>{(isResizing || isCheckingLimit) ? 'Processing...' : 'Resize Now'}</span>
              </button>
            </div>

          </div>

          {/* BULK ZIP DOWNLOAD */}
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

          {/* LIST */}
          <div className="grid grid-cols-1 gap-4">
            {images.map((img) => (
              <div key={img.id} className="glass-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-black/40 flex-shrink-0 border border-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.previewUrl} alt={img.file.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="text-sm font-semibold text-white truncate max-w-[200px] sm:max-w-[300px]">
                      {img.file.name}
                    </h4>
                    <p className="text-xs text-gray-400 mt-1">
                      Original: <span className="text-gray-300 font-medium">{img.originalWidth} × {img.originalHeight}px</span> ({formatSize(img.originalSize)})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                  {img.isProcessing ? (
                    <div className="flex items-center gap-2 text-xs text-violet-400 animate-pulse">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Resizing...</span>
                    </div>
                  ) : img.resizedWidth ? (
                    <div className="text-right">
                      <div className="text-xs font-bold text-emerald-400">
                        Resized: {img.resizedWidth} × {img.resizedHeight}px
                      </div>
                      <span className="text-[11px] text-gray-400">
                        File Size: {formatSize(img.resizedSize || 0)}
                      </span>
                    </div>
                  ) : (
                    <button
                      onClick={processResizing}
                      className="text-xs text-violet-400 hover:underline"
                    >
                      Click to Resize
                    </button>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => downloadSingle(img)}
                      disabled={!img.resizedUrl || img.isProcessing}
                      className="p-2.5 rounded-xl bg-violet-600/20 hover:bg-violet-600 text-violet-300 hover:text-white transition-all disabled:opacity-40 border border-violet-500/30"
                      title="Download Resized File"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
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

    </div>
  );
}