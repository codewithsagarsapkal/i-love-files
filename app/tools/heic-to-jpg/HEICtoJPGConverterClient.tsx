'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, Zap,
  FileArchive, Shield, Clock, Layers, HelpCircle, Sliders, ChevronDown, Image as ImageIcon
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 🔴 ADSENSE SLOT IDs (Add your unique slot IDs here)
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false; // Set to true when live

type OutputFormat = 'jpeg' | 'png';

interface HEICFileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  previewUrl?: string;
  processedUrl?: string;
  processedBlob?: Blob;
  convertedSize?: number;
  status: 'idle' | 'converting' | 'done' | 'error';
  errorMessage?: string;
}

export default function HEICtoJPGConverterClient() {
  const [files, setFiles] = useState<HEICFileItem[]>([]);
  const [format, setFormat] = useState<OutputFormat>('jpeg');
  const [quality, setQuality] = useState<number>(0.80); // Default: Balanced (80%)
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [hasSettingsChanged, setHasSettingsChanged] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to format file sizes
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Handle File Upload
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const selectedFiles = Array.from(e.target.files);
    const validFiles = selectedFiles.filter((f) => 
      f.name.toLowerCase().endsWith('.heic') || 
      f.name.toLowerCase().endsWith('.heif') ||
      f.type.includes('heic') || 
      f.type.includes('heif')
    );

    if (validFiles.length === 0) {
      alert('Please select valid HEIC or HEIF image files.');
      return;
    }

    const newItems: HEICFileItem[] = validFiles.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      name: file.name,
      size: file.size,
      status: 'idle',
    }));

    setFiles((prev) => [...prev, ...newItems]);
    setHasSettingsChanged(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Remove Single File
  const removeFile = (id: string) => {
    setFiles((prev) => {
      const filtered = prev.filter((item) => item.id !== id);
      const removed = prev.find((item) => item.id === id);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      if (removed?.processedUrl) URL.revokeObjectURL(removed.processedUrl);
      return filtered;
    });
  };

  // Clear All Files
  const clearAll = () => {
    files.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      if (item.processedUrl) URL.revokeObjectURL(item.processedUrl);
    });
    setFiles([]);
    setHasSettingsChanged(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Batch Convert HEIC to JPG / PNG
  const handleProcessFiles = async () => {
    if (files.length === 0 || isProcessing) return;
    setIsProcessing(true);

    try {
      // Dynamic import of heic2any for browser-side conversion
      const heic2any = (await import('heic2any')).default;

      for (let i = 0; i < files.length; i++) {
        const item = files[i];
        setLoadingText(`Converting image ${i + 1} of ${files.length}...`);

        setFiles((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, status: 'converting' } : f))
        );

        try {
          const resultBlob = (await heic2any({
            blob: item.file,
            toType: format === 'jpeg' ? 'image/jpeg' : 'image/png',
            quality: quality,
          })) as Blob;

          const singleBlob = Array.isArray(resultBlob) ? resultBlob[0] : resultBlob;
          const processedUrl = URL.createObjectURL(singleBlob);

          setFiles((prev) =>
            prev.map((f) =>
              f.id === item.id
                ? {
                    ...f,
                    processedUrl,
                    previewUrl: processedUrl,
                    processedBlob: singleBlob,
                    convertedSize: singleBlob.size,
                    status: 'done',
                  }
                : f
            )
          );
        } catch (err: any) {
          console.error(`Error converting ${item.name}:`, err);
          setFiles((prev) =>
            prev.map((f) =>
              f.id === item.id
                ? { ...f, status: 'error', errorMessage: 'Failed to convert file.' }
                : f
            )
          );
        }
      }
    } catch (e) {
      alert('Failed to load converter module. Please try again.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
      setHasSettingsChanged(false);
    }
  };

  // Download All as ZIP
  const handleDownloadAllZip = async () => {
    const convertedItems = files.filter((f) => f.status === 'done' && f.processedBlob);
    if (convertedItems.length === 0) return;

    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();

      convertedItems.forEach((item) => {
        const ext = format === 'jpeg' ? 'jpg' : 'png';
        const newName = item.name.replace(/\.(heic|heif)$/i, `.${ext}`);
        if (item.processedBlob) {
          zip.file(newName, item.processedBlob);
        }
      });

      const content = await zip.generateAsync({ type: 'blob' });
      const zipUrl = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = zipUrl;
      link.download = `ilovefiles-converted-images.zip`;
      link.click();
      URL.revokeObjectURL(zipUrl);
    } catch (err) {
      alert('Error generating ZIP file.');
    }
  };

  const faqs = [
    {
      q: 'Is this HEIC to JPG converter completely free?',
      a: 'Yes! All features on ilovefiles are 100% free with unlimited access, no daily limits, and no hidden subscriptions.',
    },
    {
      q: 'Are my uploaded HEIC photos safe and private?',
      a: 'Yes! All processing happens locally in your web browser. Your photos are never uploaded or stored on any external server.',
    },
    {
      q: 'Can I convert multiple HEIC files at once?',
      a: 'Yes, you can drag and drop multiple HEIC or HEIF files, convert them in bulk, and download everything as a single ZIP file.',
    },
    {
      q: 'Will converting HEIC to JPG lower image quality?',
      a: 'No. You can select "High Quality" mode to preserve maximum visual detail during conversion.',
    },
  ];

  const hasConvertedFiles = files.some((f) => f.status === 'done');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-gray-900 dark:text-gray-100">
      
      {/* 1. TOOL HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link 
            href="/" 
            className="p-2.5 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 text-gray-700 dark:text-gray-300 transition-all shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <span>HEIC to JPG Converter</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Convert Apple HEIC & HEIF photos to JPG or PNG on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        {files.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* 2. DROPZONE SECTION */}
      {files.length === 0 ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white dark:bg-white/[0.02] border-2 border-dashed border-violet-500/30 hover:border-violet-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-violet-50 dark:hover:bg-violet-950/10 group flex flex-col items-center justify-center gap-4 shadow-sm min-h-[260px]"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept=".heic,.heif"
            multiple
            className="hidden" 
          />
          
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <ImageIcon className="w-8 h-8 shrink-0" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop HEIC Photos</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Fast, secure & browser-side batch conversion</p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free & Secure browser processing — No server uploads</span>
          </div>
        </div>
      ) : (
        /* 3. CONTROLS & SETTINGS BAR */
        <div className="space-y-6">
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-5">
            <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-white/5">
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">{files.length} {files.length === 1 ? 'Photo' : 'Photos'} Selected</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Configure target format and compression quality</p>
                </div>
              </div>

              {/* CONVERSION OPTIONS */}
              <div className="flex flex-wrap items-center gap-4 w-full xl:w-auto">
                {/* Format Switcher */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">Format:</span>
                  <div className="flex bg-gray-100 dark:bg-white/5 p-1 rounded-xl border border-gray-200 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => { setFormat('jpeg'); setHasSettingsChanged(true); }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        format === 'jpeg'
                          ? 'bg-violet-600 text-white shadow-sm'
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      JPG
                    </button>
                    <button
                      type="button"
                      onClick={() => { setFormat('png'); setHasSettingsChanged(true); }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        format === 'png'
                          ? 'bg-violet-600 text-white shadow-sm'
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      PNG
                    </button>
                  </div>
                </div>

                {/* Quality Presets Switcher */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">Quality:</span>
                  <div className="flex bg-gray-100 dark:bg-white/5 p-1 rounded-xl border border-gray-200 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => { setQuality(0.95); setHasSettingsChanged(true); }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        quality === 0.95
                          ? 'bg-violet-600 text-white shadow-sm'
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      High Quality
                    </button>
                    <button
                      type="button"
                      onClick={() => { setQuality(0.80); setHasSettingsChanged(true); }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        quality === 0.80
                          ? 'bg-violet-600 text-white shadow-sm'
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      Balanced
                    </button>
                    <button
                      type="button"
                      onClick={() => { setQuality(0.60); setHasSettingsChanged(true); }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        quality === 0.60
                          ? 'bg-violet-600 text-white shadow-sm'
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      Compressed
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
              <div>
                {hasSettingsChanged ? (
                  <p className="text-xs text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Settings changed! Re-convert to apply changes.
                  </p>
                ) : (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Ready to convert {files.length} {files.length === 1 ? 'file' : 'files'} to {format.toUpperCase()}.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  type="button"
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
                  accept=".heic,.heif"
                  multiple
                  className="hidden" 
                />

                {hasConvertedFiles && files.length > 1 && (
                  <button
                    type="button"
                    onClick={handleDownloadAllZip}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                  >
                    <FileArchive className="w-4 h-4" />
                    <span>Download All (ZIP)</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleProcessFiles}
                  disabled={isProcessing}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20"
                >
                  <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>{isProcessing ? (loadingText || 'Converting...') : 'Convert Now'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* 🔴 AD SLOT 1: BELOW TOOL CONTROLS */}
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

          {/* 4. PREVIEW GRID SECTION */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Files List ({files.length})
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {files.map((item) => {
                const ext = format === 'jpeg' ? 'jpg' : 'png';
                const convertedName = item.name.replace(/\.(heic|heif)$/i, `.${ext}`);

                return (
                  <div 
                    key={item.id}
                    className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-3 rounded-2xl relative group hover:border-violet-500/50 transition-all space-y-2 flex flex-col justify-between shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() => removeFile(item.id)}
                      className="absolute top-2 right-2 p-1 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-600 dark:text-red-400 transition-all border border-red-500/30 z-10"
                      title="Remove"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>

                    <div className="w-full aspect-square rounded-xl bg-gray-100 dark:bg-black/40 overflow-hidden border border-gray-200 dark:border-white/10 flex items-center justify-center p-1 relative">
                      {item.previewUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img 
                          src={item.previewUrl} 
                          alt={item.name} 
                          className="max-h-full max-w-full object-contain rounded"
                        />
                      ) : (
                        <div className="text-center p-2">
                          <ImageIcon className="w-8 h-8 text-violet-500 mx-auto mb-1 opacity-60" />
                          <span className="text-[10px] text-gray-400 uppercase font-bold">HEIC File</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1 text-xs">
                      <p className="font-semibold text-gray-900 dark:text-white truncate" title={item.name}>
                        {item.status === 'done' ? convertedName : item.name}
                      </p>
                      
                      <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
                        <span>{formatBytes(item.size)}</span>
                        {item.convertedSize && (
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                            → {formatBytes(item.convertedSize)}
                          </span>
                        )}
                      </div>

                      {item.status === 'done' && item.processedUrl && (
                        <a
                          href={item.processedUrl}
                          download={convertedName}
                          className="w-full mt-2 py-1.5 px-2 rounded-lg bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-[11px] flex items-center justify-center gap-1 transition-all"
                        >
                          <Download className="w-3 h-3" />
                          <span>Download</span>
                        </a>
                      )}

                      {item.status === 'error' && (
                        <p className="text-[10px] text-red-500 font-medium">{item.errorMessage}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* 🔴 AD SLOT 2: MIDDLE CONTENT HORIZONTAL AD */}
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

      {/* 5. SEO & INFORMATIONAL CONTENT SECTION */}
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-12">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Convert <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">HEIC to JPG & PNG Online</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Effortlessly convert your Apple iPhone and iPad HEIC/HEIF photos into universally compatible JPG or PNG images directly in your browser with <strong className="text-gray-900 dark:text-white">ILoveFiles</strong>.
          </p>
        </div>

        {/* 4 FEATURE CARDS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Secure & Private</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Your photos are converted client-side inside your browser. No files are ever sent or stored on any server.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Batch Conversion</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Upload dozens of HEIC photos at once, convert them together, and download them cleanly as a ZIP package.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Custom Quality & Format</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Choose between JPG or PNG output formats and select your preferred quality level.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Unlimited Usage</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              No daily conversion caps, watermarks, registrations, or subscriptions required.
            </p>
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
              Everything you need to know about converting HEIC photos on ILoveFiles.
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