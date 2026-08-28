'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, Image as ImageIcon, Zap, CheckCircle,
  FileArchive, Shield, Clock, Layers, HelpCircle, Sliders, FileType
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';
import JSZip from 'jszip';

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
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [hasSettingsChanged, setHasSettingsChanged] = useState(false);

  // Upgrade Modal State
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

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

  const checkAndConsumeLimit = async (count: number = 1): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      const GUEST_LIMIT = 5;
      const today = new Date().toISOString().split('T')[0];
      
      const storedDate = localStorage.getItem('ilovefiles_guest_img_date');
      let usage = parseInt(localStorage.getItem('ilovefiles_guest_img_usage') || '0', 10);

      if (storedDate !== today) {
        usage = 0;
        localStorage.setItem('ilovefiles_guest_img_date', today);
        localStorage.setItem('ilovefiles_guest_img_usage', '0');
      }
      
      if (usage + count > GUEST_LIMIT) {
        setLimitMessage(`Free guest daily limit reached (${usage}/${GUEST_LIMIT}). Please log in for up to 20 free daily compressions.`);
        setShowUpgradeModal(true);
        return false;
      }

      localStorage.setItem('ilovefiles_guest_img_usage', (usage + count).toString());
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
        setLimitMessage(data.message || 'Daily limit reached. Please upgrade to Pro.');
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
    setImageFiles((prev) => prev.filter((item) => item.id !== id));
  };

  const clearAll = () => {
    setImageFiles([]);
    setHasSettingsChanged(false);
  };

  const compressSingleImage = async (
    item: ImageFileItem, 
    level: CompressionLevel, 
    requestedFormat: string
  ): Promise<{ compressedBlob: Blob; compressedUrl: string; size: number; finalFormat: string }> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = item.previewUrl;
      img.onload = async () => {
        let width = img.width;
        let height = img.height;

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
          reject(new Error('Canvas context failed'));
          return;
        }

        let exportFormat = requestedFormat === 'keep' ? item.file.type : requestedFormat;

        if (exportFormat === 'image/png' && (level === 'max' || level === 'balanced')) {
          exportFormat = 'image/jpeg';
        }

        if (exportFormat === 'image/jpeg' || exportFormat === 'image/jpg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(img, 0, 0, width, height);

        const getCanvasBlob = (fmt: string, q: number): Promise<Blob | null> => {
          return new Promise((res) => canvas.toBlob((b) => res(b), fmt, q));
        };

        let currentQuality = initialQuality;
        let blob = await getCanvasBlob(exportFormat, currentQuality);

        if (blob && blob.size >= item.originalSize && exportFormat !== 'image/jpeg') {
          exportFormat = 'image/jpeg';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, width, height);
          blob = await getCanvasBlob('image/jpeg', 0.45);
        }

        let attempts = 0;
        while (blob && blob.size >= item.originalSize && currentQuality > 0.15 && attempts < 3) {
          currentQuality -= 0.15;
          attempts++;
          blob = await getCanvasBlob(exportFormat, currentQuality);
        }

        if (!blob) {
          reject(new Error('Blob creation failed'));
          return;
        }

        const compressedUrl = URL.createObjectURL(blob);
        resolve({ 
          compressedBlob: blob, 
          compressedUrl, 
          size: blob.size,
          finalFormat: exportFormat
        });
      };
      img.onerror = (err) => reject(err);
    });
  };

  const handleCompressAll = async () => {
    if (imageFiles.length === 0) return;
    if (isProcessing || isCheckingLimit) return;

    if (hasSettingsChanged || imageFiles.some(img => !img.compressedUrl)) {
      setIsCheckingLimit(true);
      const canProceed = await checkAndConsumeLimit(imageFiles.length);
      if (!canProceed) {
        setIsCheckingLimit(false);
        return;
      }
      setIsCheckingLimit(false);
    }

    setIsProcessing(true);
    setLoadingText('Compressing images...');

    const updatedItems = [...imageFiles];

    for (let i = 0; i < updatedItems.length; i++) {
      const item = updatedItems[i];
      setLoadingText(`Compressing ${i + 1} of ${updatedItems.length}: ${item.name}`);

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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* TOOL HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>Image Compressor Online</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Bulk image compressor on <span className="text-indigo-400 font-semibold">ilovefiles</span> to 20kb, 50kb, 100kb, 200kb, or 1MB with high fidelity retention.
            </p>
          </div>
        </div>

        {imageFiles.length > 0 && (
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
      {imageFiles.length === 0 ? (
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
            <h3 className="text-lg font-bold text-white">Select or Drag & Drop Image Files</h3>
            <p className="text-xs text-gray-400">Support for JPG, JPEG, PNG, WebP & bulk image size compressor</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>100% Secure client-side image compressor powered by ilovefiles</span>
          </div>
        </div>
      ) : (
        /* CONTROLS & SETTINGS BAR */
        <div className="space-y-6">
          <div className="glass-card p-6 space-y-5">
            <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 pb-4 border-b border-white/10">
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{imageFiles.length} Images Selected</h4>
                  <p className="text-xs text-gray-400">Customize compression parameters below</p>
                </div>
              </div>

              {/* SETTINGS OPTIONS */}
              <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
                
                {/* Compression Level */}
                <div className="flex items-center bg-black/40 rounded-xl p-1 border border-white/10 text-xs">
                  <button
                    onClick={() => setCompressionLevel('high')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all ${compressionLevel === 'high' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
                  >
                    High Quality
                  </button>
                  <button
                    onClick={() => setCompressionLevel('balanced')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all ${compressionLevel === 'balanced' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
                  >
                    Balanced
                  </button>
                  <button
                    onClick={() => setCompressionLevel('max')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all ${compressionLevel === 'max' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:text-white'}`}
                  >
                    Max Compression
                  </button>
                </div>

                {/* File Format Selector */}
                <div className="relative flex items-center bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 gap-2 text-xs text-gray-300">
                  <FileType className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span className="text-gray-400 hidden sm:inline">Format:</span>
                  <select
                    value={targetFormat}
                    onChange={(e) => setTargetFormat(e.target.value)}
                    className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
                  >
                    <option value="keep" className="bg-gray-900 text-white">Keep Original Format</option>
                    <option value="image/jpeg" className="bg-gray-900 text-white">Convert to JPG</option>
                    <option value="image/png" className="bg-gray-900 text-white">Convert to PNG</option>
                    <option value="image/webp" className="bg-gray-900 text-white">Convert to WebP</option>
                  </select>
                </div>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl glass-card hover:bg-white/10 text-xs font-semibold text-gray-300 transition-all border border-white/10 flex items-center gap-1.5"
                >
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
              </div>
            </div>

            {/* STATUS & ACTION BUTTONS LINE (COMPRESS BUTTON RIGHT ALIGNED HERE) */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
              {/* Left Side Status */}
              <div>
                {hasSettingsChanged ? (
                  <p className="text-xs text-amber-400 font-medium flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Settings changed! Click "Re-Compress All" to apply changes.
                  </p>
                ) : imageFiles.some(img => img.compressedUrl) ? (
                  <p className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" /> Compression successfully applied!
                  </p>
                ) : (
                  <p className="text-xs text-gray-400">
                    Ready to compress {imageFiles.length} {imageFiles.length === 1 ? 'image' : 'images'}.
                  </p>
                )}
              </div>

              {/* Right Side Buttons */}
              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  onClick={handleCompressAll}
                  disabled={isProcessing || isCheckingLimit}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-600/20"
                >
                  <RefreshCw className={`w-4 h-4 ${(isProcessing || isCheckingLimit) ? 'animate-spin' : ''}`} />
                  <span>
                    {(isProcessing || isCheckingLimit) 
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

          {/* LOADING STATE */}
          {isProcessing && (
            <div className="glass-card p-6 text-center text-gray-300 space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-400" />
              <p className="text-xs font-semibold">{loadingText}</p>
            </div>
          )}

          {/* PREVIEW GRID */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Uploaded Images ({imageFiles.length})
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {imageFiles.map((item) => (
                <div 
                  key={item.id}
                  className="glass-card p-3 rounded-2xl relative group border border-white/10 hover:border-indigo-500/50 transition-all space-y-2 flex flex-col justify-between"
                >
                  {/* REMOVE BUTTON */}
                  <button
                    onClick={() => removeFile(item.id)}
                    className="absolute top-2 right-2 p-1 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-400 transition-all border border-red-500/30 z-10"
                    title="Remove"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>

                  {/* THUMBNAIL */}
                  <div className="w-full aspect-square rounded-xl bg-black/40 overflow-hidden border border-white/10 flex items-center justify-center p-1 relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={item.previewUrl} 
                      alt={item.name} 
                      className="max-h-full max-w-full object-contain rounded"
                    />
                  </div>

                  {/* DETAILS */}
                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-white truncate" title={item.name}>{item.name}</p>
                    <div className="flex items-center justify-between text-[11px] text-gray-400">
                      <span>Original: {formatSize(item.originalSize)}</span>
                    </div>
                    {item.compressedSize !== undefined && !hasSettingsChanged && (
                      <div className="flex items-center justify-between text-[11px] text-emerald-400 font-semibold">
                        <span>New: {formatSize(item.compressedSize)}</span>
                        <span>
                          (-{Math.max(0, Math.round((1 - item.compressedSize / item.originalSize) * 100))}%)
                        </span>
                      </div>
                    )}
                  </div>

                  {/* DOWNLOAD */}
                  {item.compressedUrl && !hasSettingsChanged && (
                    <button
                      onClick={() => downloadSingle(item)}
                      className="w-full py-1.5 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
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

      {/* UPGRADE MODAL */}
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        message={limitMessage} 
      />

      {/* SEO SECTION WITH ILOVEFILES BRANDING */}
      <div className="mt-50 pt-8 border-t border-white/10 space-y-12 text-gray-300">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Free <span className="text-indigo-400">Image Compressor Online</span> by ilovefiles
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            Looking for an image compressor to 20kb, 50kb, 100kb, 200kb, or 1MB? On <span className="text-white font-semibold">ilovefiles</span>, our advanced bulk image compressor and jpeg image compressor lets you reduce image size effortlessly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
            <Shield className="w-6 h-6 text-indigo-400" />
            <h4 className="text-sm font-bold text-white">100% Private & Secure</h4>
            <p className="text-xs text-gray-400">
              All file processing runs client-side in your browser. Your images are never saved on server logs.
            </p>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
            <Zap className="w-6 h-6 text-yellow-400" />
            <h4 className="text-sm font-bold text-white">Bulk Processing</h4>
            <p className="text-xs text-gray-400">
              Compress multiple images simultaneously and download them individually or packed in a ZIP archive.
            </p>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
            <Layers className="w-6 h-6 text-purple-400" />
            <h4 className="text-sm font-bold text-white">Format Conversion</h4>
            <p className="text-xs text-gray-400">
              Convert image formats to JPEG, PNG, or WebP while shrinking file size to fit strict KB limits.
            </p>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
            <Clock className="w-6 h-6 text-emerald-400" />
            <h4 className="text-sm font-bold text-white">Fast & Free</h4>
            <p className="text-xs text-gray-400">
              Instant compression without installing software, directly on ilovefiles.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}