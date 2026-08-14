'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, Archive, 
  ArrowLeft, Sparkles, Image as ImageIcon, Zap, Layers 
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
  originalFormat: string;
  originalSize: number;
  convertedSize?: number;
  convertedUrl?: string;
  convertedBlob?: Blob;
  isProcessing?: boolean;
}

export default function ImageConverterPage() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [targetFormat, setTargetFormat] = useState<'jpeg' | 'png' | 'webp'>('png');
  const [isConverting, setIsConverting] = useState(false);
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  const [isZipping, setIsZipping] = useState(false);

  // Universal Upgrade Modal States
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  // Helper to format bytes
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

  // Select Files
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selectedFiles = Array.from(e.target.files);

    const newImages: ImageItem[] = selectedFiles.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      previewUrl: URL.createObjectURL(file),
      originalFormat: file.type.split('/')[1]?.toUpperCase() || 'UNKNOWN',
      originalSize: file.size,
    }));

    setImages((prev) => [...prev, ...newImages]);
  };

  // Convert Single Image via Canvas
  const convertSingleImage = (imgItem: ImageItem, format: 'jpeg' | 'png' | 'webp'): Promise<ImageItem> => {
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

        // Handle transparency for JPEG conversion
        if (format === 'jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(img, 0, 0, img.width, img.height);
        const mimeType = `image/${format}`;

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

  // Convert All Images
  const processConversion = async (format = targetFormat, skipLimitCheck = false) => {
    if (images.length === 0 || isConverting || isCheckingLimit) return;

    // 1. Limit Check Step (Spin start)
    setIsCheckingLimit(true);
    if (!skipLimitCheck) {
      const canProceed = await checkAndConsumeLimit(images.length);
      if (!canProceed) {
        setIsCheckingLimit(false);
        return;
      }
    }
    setIsCheckingLimit(false);

    // 2. Conversion Step (Spin continue)
    setIsConverting(true);
    setImages((prev) => prev.map((img) => ({ ...img, isProcessing: true })));

    const updatedImages = await Promise.all(
      images.map((img) => convertSingleImage(img, format))
    );

    setImages(updatedImages);
    setIsConverting(false);
  };

  // Handle Target Format Change
  const handleFormatChange = (newFormat: 'jpeg' | 'png' | 'webp') => {
    setTargetFormat(newFormat);
    if (images.length > 0) {
      processConversion(newFormat, true);
    }
  };

  // Single Image Download
  const downloadSingle = (img: ImageItem) => {
    if (!img.convertedUrl) return;
    const a = document.createElement('a');
    a.href = img.convertedUrl;
    const ext = targetFormat === 'jpeg' ? 'jpg' : targetFormat;
    a.download = `converted_${img.file.name.replace(/\.[^/.]+$/, "")}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Load JSZip Dynamically from CDN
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

  // Download All as ZIP
  const downloadAllAsZip = async () => {
    if (images.length === 0 || isZipping) return;
    setIsZipping(true);

    try {
      const JSZip = await loadJSZip();
      const zip = new JSZip();
      const ext = targetFormat === 'jpeg' ? 'jpg' : targetFormat;

      images.forEach((img, idx) => {
        if (img.convertedBlob) {
          const filename = `converted_${idx + 1}_${img.file.name.replace(/\.[^/.]+$/, "")}.${ext}`;
          zip.file(filename, img.convertedBlob);
        }
      });

      const content = await zip.generateAsync({ type: 'blob' });
      const zipUrl = URL.createObjectURL(content);

      const a = document.createElement('a');
      a.href = zipUrl;
      a.download = `MediaCraft_Converted_Images.zip`;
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

  // Remove Single Image
  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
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
              <span>Universal Format Converter</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Convert PNG, JPG, WebP, AVIF & HEIC to any image format instantly in browser.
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

      {/* UPLOAD DROPZONE */}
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
            <Upload className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Click or Drag & Drop Images Here</h3>
            <p className="text-xs text-gray-400">Supports PNG, JPG, WEBP, AVIF & HEIC (Batch selection allowed)</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>Fast client-side batch processing</span>
          </div>
        </div>
      ) : (
        /* CONVERSION PANEL */
        <div className="space-y-6">
          
          {/* FORMAT OPTIONS CARD */}
          <div className="glass-card p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              {/* TARGET FORMAT SELECTION */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">
                  Select Target Format
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleFormatChange('png')}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-2 ${
                      targetFormat === 'png'
                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                        : 'glass-card text-gray-400 hover:text-white border-white/10'
                    }`}
                  >
                    <span>PNG</span>
                    <span className="text-[10px] opacity-75">(Lossless / Transparent)</span>
                  </button>

                  <button
                    onClick={() => handleFormatChange('jpeg')}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-2 ${
                      targetFormat === 'jpeg'
                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                        : 'glass-card text-gray-400 hover:text-white border-white/10'
                    }`}
                  >
                    <span>JPG</span>
                    <span className="text-[10px] opacity-75">(Universal / Light)</span>
                  </button>

                  <button
                    onClick={() => handleFormatChange('webp')}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-2 ${
                      targetFormat === 'webp'
                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                        : 'glass-card text-gray-400 hover:text-white border-white/10'
                    }`}
                  >
                    <span>WEBP</span>
                    <span className="text-[10px] opacity-75">(Modern Web standard)</span>
                  </button>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex flex-wrap items-center gap-3 pt-2 md:pt-0">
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
                  onClick={() => processConversion()}
                  disabled={isConverting || isCheckingLimit || images.length === 0}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-semibold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-md shadow-indigo-600/20"
                >
                  <RefreshCw className={`w-4 h-4 ${(isConverting || isCheckingLimit) ? 'animate-spin' : ''}`} />
                  <span>{(isConverting || isCheckingLimit) ? 'Processing...' : 'Convert'}</span>
                </button>
              </div>

            </div>
          </div>

          {/* BULK ZIP DOWNLOAD BUTTON */}
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              <span>Files to Convert ({images.length})</span>
            </h2>

            <button
              onClick={downloadAllAsZip}
              disabled={isZipping || images.some(img => !img.convertedUrl)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-pink-600 text-white text-xs font-semibold hover:opacity-90 transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2 disabled:opacity-50"
            >
              <Archive className={`w-4 h-4 ${isZipping ? 'animate-bounce' : ''}`} />
              <span>{isZipping ? 'Creating ZIP...' : 'Download All as ZIP'}</span>
            </button>
          </div>

          {/* IMAGES LIST */}
          <div className="grid grid-cols-1 gap-4">
            {images.map((img) => (
              <div key={img.id} className="glass-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                
                {/* PREVIEW & DETAILS */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-black/40 flex-shrink-0 border border-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.previewUrl} alt={img.file.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="text-sm font-semibold text-white truncate max-w-[200px] sm:max-w-[300px]">
                      {img.file.name}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-bold text-gray-300">
                        {img.originalFormat}
                      </span>
                      <span className="text-xs text-gray-400">({formatSize(img.originalSize)})</span>
                    </div>
                  </div>
                </div>

                {/* OUTPUT & ACTION */}
                <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                  {img.isProcessing ? (
                    <div className="flex items-center gap-2 text-xs text-indigo-400 animate-pulse">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Converting...</span>
                    </div>
                  ) : img.convertedSize ? (
                    <div className="text-right">
                      <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                        <span>Converted to {targetFormat.toUpperCase()}</span>
                      </div>
                      <span className="text-[11px] text-gray-400">
                        New Size: {formatSize(img.convertedSize)}
                      </span>
                    </div>
                  ) : (
                    <button
                      onClick={() => processConversion()}
                      className="text-xs text-indigo-400 hover:underline"
                    >
                      Click to Convert
                    </button>
                  )}

                  {/* DOWNLOAD & REMOVE */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => downloadSingle(img)}
                      disabled={!img.convertedUrl || img.isProcessing}
                      className="p-2.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white transition-all disabled:opacity-40 border border-indigo-500/30"
                      title="Download Converted File"
                    >
                      <Download className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => removeImage(img.id)}
                      className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all border border-red-500/20"
                      title="Remove Image"
                    >
                      <Trash2 className="w-4 h-4" />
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