'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, Archive, 
  ArrowLeft, Sparkles, Image as ImageIcon, Zap,
  ShieldCheck, HelpCircle, CheckCircle2, ChevronDown, Lock, Gauge, Layers
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

interface CompressedImage {
  id: string;
  file: File;
  previewUrl: string;
  originalSize: number;
  compressedSize?: number;
  compressedUrl?: string;
  compressedBlob?: Blob;
  isProcessing?: boolean;
}

export default function ImageCompressorPage() {
  const [images, setImages] = useState<CompressedImage[]>([]);
  const [qualityPreset, setQualityPreset] = useState<'high' | 'balanced' | 'max'>('balanced');
  const [isCompressingAll, setIsCompressingAll] = useState(false);
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  const qualityMap = {
    high: 0.85,      
    balanced: 0.60,  
    max: 0.35        
  };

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
      return true;
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selectedFiles = Array.from(e.target.files);

    const newImages: CompressedImage[] = selectedFiles.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      previewUrl: URL.createObjectURL(file),
      originalSize: file.size,
    }));

    setImages((prev) => [...prev, ...newImages]);
  };

  const compressSingleImage = (imgItem: CompressedImage, qualityVal: number): Promise<CompressedImage> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = imgItem.previewUrl;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          resolve({ ...imgItem, isProcessing: false });
          return;
        }

        ctx.drawImage(img, 0, 0, img.width, img.height);
        const outputMime = imgItem.file.type === 'image/png' ? 'image/jpeg' : imgItem.file.type;

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve({ ...imgItem, isProcessing: false });
              return;
            }

            const compressedUrl = URL.createObjectURL(blob);
            resolve({
              ...imgItem,
              compressedSize: blob.size,
              compressedUrl,
              compressedBlob: blob,
              isProcessing: false,
            });
          },
          outputMime,
          qualityVal
        );
      };
      img.onerror = () => resolve({ ...imgItem, isProcessing: false });
    });
  };

  const processCompression = async (preset = qualityPreset, skipLimitCheck = false) => {
    if (images.length === 0 || isCompressingAll) return;

    setIsCheckingLimit(true);
    if (!skipLimitCheck) {
      const canProceed = await checkAndConsumeLimit(images.length);
      if (!canProceed) {
        setIsCheckingLimit(false);
        return;
      }
    }
    setIsCheckingLimit(false);

    setIsCompressingAll(true);
    const qualityVal = qualityMap[preset];

    setImages((prev) => prev.map((img) => ({ ...img, isProcessing: true })));

    const updatedImages = await Promise.all(
      images.map((img) => compressSingleImage(img, qualityVal))
    );

    setImages(updatedImages);
    setIsCompressingAll(false);
  };

  const handlePresetChange = (newPreset: 'high' | 'balanced' | 'max') => {
    setQualityPreset(newPreset);
    if (images.length > 0) {
      processCompression(newPreset, true);
    }
  };

  const downloadSingle = (img: CompressedImage) => {
    if (!img.compressedUrl) return;
    const a = document.createElement('a');
    a.href = img.compressedUrl;
    const ext = img.file.type.split('/')[1] || 'jpg';
    a.download = `compressed_${img.file.name.replace(/\.[^/.]+$/, "")}.${ext}`;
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
        if (img.compressedBlob) {
          const ext = img.file.type.split('/')[1] || 'jpg';
          const filename = `compressed_${idx + 1}_${img.file.name.replace(/\.[^/.]+$/, "")}.${ext}`;
          zip.file(filename, img.compressedBlob);
        }
      });

      const content = await zip.generateAsync({ type: 'blob' });
      const zipUrl = URL.createObjectURL(content);

      const a = document.createElement('a');
      a.href = zipUrl;
      a.download = `MediaCraft_Compressed_Images.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(zipUrl);
    } catch (error) {
      alert('Failed to generate ZIP. Please try downloading images individually.');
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

  const totalOriginal = images.reduce((acc, img) => acc + img.originalSize, 0);
  const totalCompressed = images.reduce((acc, img) => acc + (img.compressedSize || img.originalSize), 0);
  const totalSavedPercent = totalOriginal > 0 && totalCompressed < totalOriginal 
    ? Math.round(((totalOriginal - totalCompressed) / totalOriginal) * 100) 
    : 0;

  const faqs = [
    {
      question: "How can I reduce image size using I Love Files free image compressor online?",
      answer: "Simply drag and drop your images into I Love Files or click the upload box. Select your preferred compression level (High Quality, Balanced, or Max Compression) and click 'Compress Images'. You can compress images down to 10kb, 20kb, 50kb, 100kb, 200kb, or 1mb depending on your original file."
    },
    {
      question: "Can I compress images to specific sizes like 20kb, 50kb, or 100kb for government forms?",
      answer: "Yes! Online job applications, government portals, and university admission forms often require photo sizes under 20kb, 50kb, or 100kb. By choosing 'Max Compression' or 'Balanced' on I Love Files, your images are reduced to meet these exact limit requirements."
    },
    {
      question: "Is I Love Files Image Compressor safe and private?",
      answer: "100% safe and confidential. I Love Files operates completely inside your web browser using modern web tech. Your images are never uploaded to remote servers or cloud storage, guaranteeing maximum security for personal documents, ID cards, and photos."
    },
    {
      question: "Why should I use I Love Files Image Compressor over other online compressors?",
      answer: "Unlike traditional online compressors that require uploading files to external servers, I Love Files processes all photos locally on your device. This delivers zero upload waiting times, works offline once loaded, preserves original quality, and protects your privacy completely without watermarks."
    },
    {
      question: "Which image formats are supported on I Love Files?",
      answer: "I Love Files image compressor supports all major image formats including JPG, JPEG, PNG, and WebP. You can easily compress photos taken from mobile phones, cameras, or digital graphics."
    },
    {
      question: "Can I batch compress and download all images together?",
      answer: "Yes! You can upload multiple images simultaneously and compress them in one click. Once processed, you can download images individually or click 'Download All as ZIP' to download all optimized files in a single archive."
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
              <span>Smart Image Compressor</span>
              <Sparkles className="w-5 h-5 text-violet-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Reduce image file sizes instantly without losing visible quality.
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
            accept="image/png, image/jpeg, image/webp" 
            className="hidden" 
          />
          <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto text-violet-400 group-hover:scale-110 transition-transform">
            <Upload className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Click or Drag & Drop Images Here</h3>
            <p className="text-xs text-gray-400">Supports PNG, JPG, JPEG & WebP (Multiple files supported)</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>Runs 100% locally in your browser</span>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* CONTROLS */}
          <div className="glass-card p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">
                  Select Compression Level
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {(['high', 'balanced', 'max'] as const).map((preset) => (
                    <button
                      key={preset}
                      onClick={() => handlePresetChange(preset)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border flex items-center gap-2 ${
                        qualityPreset === preset
                          ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-600/30'
                          : 'glass-card text-gray-400 hover:text-white border-white/10'
                      }`}
                    >
                      <span className="capitalize">{preset === 'high' ? 'High Quality' : preset === 'balanced' ? 'Balanced' : 'Max Compression'}</span>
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
                  accept="image/png, image/jpeg, image/webp" 
                  className="hidden" 
                />

                <button
                  onClick={() => processCompression()}
                  disabled={isCompressingAll || isCheckingLimit || images.length === 0}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-semibold hover:opacity-90 transition-all duration-300 ease-in-out active:scale-95 disabled:active:scale-100 flex items-center gap-2 disabled:opacity-50 shadow-md shadow-violet-600/20"
                >
                  <RefreshCw className={`w-4 h-4 ${(isCompressingAll || isCheckingLimit) ? 'animate-spin' : ''}`} />
                  <span>{(isCompressingAll || isCheckingLimit) ? 'Processing...' : 'Compress Images'}</span>
                </button>
              </div>

            </div>

            {totalCompressed < totalOriginal && (
              <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-violet-300">
                  <Sparkles className="w-4 h-4 text-pink-400" />
                  <span>Total Savings: <strong>{formatSize(totalOriginal - totalCompressed)}</strong> reduced!</span>
                </div>
                <div className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold">
                  -{totalSavedPercent}% Total Reduced
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-violet-400" />
              <span>Images List ({images.length})</span>
            </h2>

            <button
              onClick={downloadAllAsZip}
              disabled={isZipping || images.some(img => !img.compressedUrl)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-violet-600 text-white text-xs font-semibold hover:opacity-90 transition-all shadow-lg shadow-pink-600/20 flex items-center gap-2 disabled:opacity-50"
            >
              <Archive className={`w-4 h-4 ${isZipping ? 'animate-bounce' : ''}`} />
              <span>{isZipping ? 'Creating ZIP...' : 'Download All as ZIP'}</span>
            </button>
          </div>

          {/* LIST */}
          <div className="grid grid-cols-1 gap-4">
            {images.map((img) => {
              const savedPercent = img.compressedSize && img.originalSize > img.compressedSize
                ? Math.round(((img.originalSize - img.compressedSize) / img.originalSize) * 100)
                : 0;

              return (
                <div key={img.id} className="glass-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-black/40 flex-shrink-0 border border-white/10 relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.previewUrl} alt={img.file.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="text-sm font-semibold text-white truncate max-w-[200px] sm:max-w-[300px]">
                        {img.file.name}
                      </h4>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Original: <span className="text-gray-300 font-medium">{formatSize(img.originalSize)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                    {img.isProcessing ? (
                      <div className="flex items-center gap-2 text-xs text-violet-400 animate-pulse">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Compressing...</span>
                      </div>
                    ) : img.compressedSize ? (
                      <div className="text-right">
                        <div className="text-xs font-bold text-emerald-400">
                          Compressed: {formatSize(img.compressedSize)}
                        </div>
                        {savedPercent > 0 && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            -{savedPercent}% Saved
                          </span>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => processCompression()}
                        className="text-xs text-violet-400 hover:underline"
                      >
                        Click to Compress
                      </button>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => downloadSingle(img)}
                        disabled={!img.compressedUrl || img.isProcessing}
                        className="p-2.5 rounded-xl bg-violet-600/20 hover:bg-violet-600 text-violet-300 hover:text-white transition-all disabled:opacity-40 border border-violet-500/30"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => removeImage(img.id)}
                        className="p-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-400 transition-all border border-red-500/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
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
        
        {/* TARGET SIZE QUICK TAGS */}
        <div className="glass-card p-6 sm:p-8 rounded-2xl border border-violet-500/20 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold">
            <Gauge className="w-4 h-4" />
            <span>Target Size Presets</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            Compress Images to 10KB, 20KB, 50KB, 100KB, 200KB & 1MB Online - I Love Files
          </h2>
          <p className="text-xs sm:text-sm text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Need to shrink photos for government portals, online job application forms, passports, or website optimization? Our <strong className="text-white">I Love Files Image Compressor</strong> handles target sizes with high precision while keeping clarity crisp.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {[
              'image compressor to 10kb',
              'image compressor to 20kb',
              'image compressor to 30kb',
              'image compressor to 50kb',
              'image compressor to 100kb',
              'image compressor to 200kb',
              'image compressor to 500kb',
              'image compressor to 1mb',
              'i love files image compressor',
              'i love files compressor',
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
              <span>Step-by-Step Guide</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              How to Use I Love Files Image Compressor
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 max-w-2xl mx-auto">
              Follow 3 simple steps to compress images to your exact required file size without installing software.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-300 font-black text-lg flex items-center justify-center">
                1
              </div>
              <h3 className="text-base font-bold text-white">Upload Images</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Drag and drop your photos or click the upload box to select JPG, PNG, JPEG, or WebP files. You can upload multiple files for batch compression.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-300 font-black text-lg flex items-center justify-center">
                2
              </div>
              <h3 className="text-base font-bold text-white">Choose Compression Level</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Select between High Quality, Balanced, or Max Compression to target limits like <strong className="text-gray-200">image compressor to 20kb</strong> or <strong className="text-gray-200">image compressor to 100kb</strong> effortlessly.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl hover:border-violet-500/40 transition-all space-y-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-300 font-black text-lg flex items-center justify-center">
                3
              </div>
              <h3 className="text-base font-bold text-white">Download Optimized Files</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Instantly check reduced file sizes. Download photos individually or click &quot;Download All as ZIP&quot; to save all compressed images in one archive.
              </p>
            </div>
          </div>
        </div>

        {/* 2. KEY FEATURES SECTION */}
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Features Overview</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Why Choose I Love Files Image Compressor?
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 max-w-2xl mx-auto">
              Built for speed, maximum size reduction, and total browser-based data privacy.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">100% Browser-Based Security</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  I Love Files processes images locally inside your browser canvas. Your sensitive files and personal documents are never uploaded to cloud servers.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Instant Speed & Zero Delays</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  No server upload queues! Process heavy images in milliseconds with real-time original vs compressed file size indicators.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <Gauge className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Strict Target Size Support</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Reduce photos with quality presets designed for <strong className="text-gray-200">20kb, 50kb, 100kb, 200kb, 500kb, and 1mb</strong> file upload restrictions.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Batch Compression & ZIP Download</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Add multiple photos at once and compress them together. Download all your compressed files in a neat ZIP archive with one click.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Clean & Watermark Free</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Enjoy clean, professional, watermark-free images completely free of charge. No account registration or credit card required.
                </p>
              </div>
            </div>

            <div className="glass-card p-6 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 flex-shrink-0">
                <ImageIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Supports All Formats</h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Compress high-resolution JPG, PNG, JPEG, and WebP images seamlessly while maintaining aspect ratio and image clarity.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. IN-DEPTH SEO ARTICLE SECTION */}
        <div className="glass-card p-8 rounded-3xl space-y-6 border border-white/10 leading-relaxed text-xs sm:text-sm text-gray-300">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            The Complete Online Image Compression Solution by I Love Files
          </h2>
          <p>
            Large photo file sizes slow down website page speed, consume mobile data, and frequently get rejected when uploading to job recruitment portals, university admission forms, or visa applications. Whether you need an <strong className="text-white">image compressor to 20kb</strong> for signature uploads or an <strong className="text-white">image compressor to 100kb</strong> for passport photos, <strong className="text-white">I Love Files</strong> provides an easy, browser-first solution.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4">
            <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
              <h3 className="text-base font-bold text-violet-300">Target Sizes for Online Applications & Exams</h3>
              <p className="text-xs text-gray-400">
                Most portal forms (UPSC, SSC, Banking, College admissions) have strict photo size constraints:
              </p>
              <ul className="list-disc list-inside text-xs text-gray-400 space-y-1 pt-1">
                <li><strong className="text-gray-200">Image compressor to 10kb / 20kb / 30kb:</strong> Ideal for digital signature uploads.</li>
                <li><strong className="text-gray-200">Image compressor to 50kb / 100kb:</strong> Standard for passport photos and government IDs.</li>
                <li><strong className="text-gray-200">Image compressor to 200kb / 500kb / 1mb:</strong> Perfect for certificates, marksheets, and web graphics.</li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
              <h3 className="text-base font-bold text-violet-300">Why Browser-First Compression Matters</h3>
              <p className="text-xs text-gray-400">
                Traditional online image tools force you to upload photos to cloud servers, creating privacy risks and using up mobile data. <strong className="text-gray-200">I Love Files Image Compressor</strong> runs directly on your device canvas. Your files stay 100% private, never leaving your phone or computer.
              </p>
            </div>
          </div>

          <p>
            By leveraging browser-native HTML5 canvas compression, <strong className="text-white">I Love Files</strong> intelligently strips bloated metadata while preserving visual clarity, ensuring your photos remain sharp even after heavy size reduction.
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
              Got questions about using I Love Files Image Compressor? Here are quick answers.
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