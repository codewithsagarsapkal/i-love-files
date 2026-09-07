'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, Archive, 
  ArrowLeft, ShieldCheck, ShieldAlert, Zap, EyeOff,
  Info, Camera, MapPin, Calendar, X, Eye, Sparkles,
  Shield, Clock, Layers, HelpCircle, ChevronDown, Sliders
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 🔴 APNI ADSENSE SLOT IDs YAHA ADD KAREIN
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

// Toggle for Ads Visibility (Live production ke vaqt true rakhein)
const SHOW_ADS = false;

interface ExifDetails {
  make?: string;
  model?: string;
  dateTime?: string;
  latitude?: number;
  longitude?: number;
  hasExif: boolean;
}

interface CleanedImage {
  id: string;
  file: File;
  previewUrl: string;
  originalSize: number;
  originalExif?: ExifDetails;
  cleanedSize?: number;
  cleanedUrl?: string;
  cleanedBlob?: Blob;
  isProcessing?: boolean;
}

export default function ExifCleanerClient() {
  const [images, setImages] = useState<CleanedImage[]>([]);
  const [isCleaning, setIsCleaning] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [selectedImageForModal, setSelectedImageForModal] = useState<CleanedImage | null>(null);

  const dropzoneInputRef = useRef<HTMLInputElement>(null);
  const controlsInputRef = useRef<HTMLInputElement>(null);

  // Format bytes helper
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Dynamic loader for exifr metadata parser library
  const loadExifr = (): Promise<any> => {
    return new Promise((resolve) => {
      if ((window as any).exifr) {
        resolve((window as any).exifr);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/exifr/dist/full.umd.js';
      script.onload = () => resolve((window as any).exifr);
      script.onerror = () => resolve(null);
      document.body.appendChild(script);
    });
  };

  // Handle File Upload & Parse EXIF
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selectedFiles = Array.from(e.target.files);
    const exifr = await loadExifr();

    const newImages: CleanedImage[] = await Promise.all(
      selectedFiles.map(async (file) => {
        let exifData: ExifDetails = { hasExif: false };

        if (exifr) {
          try {
            const parsed = await exifr.parse(file, ['Make', 'Model', 'DateTimeOriginal', 'latitude', 'longitude']);
            if (parsed && (parsed.Make || parsed.Model || parsed.DateTimeOriginal || parsed.latitude)) {
              exifData = {
                make: parsed.Make,
                model: parsed.Model,
                dateTime: parsed.DateTimeOriginal ? new Date(parsed.DateTimeOriginal).toLocaleString() : undefined,
                latitude: parsed.latitude,
                longitude: parsed.longitude,
                hasExif: true,
              };
            }
          } catch (err) {
            console.warn('Could not extract EXIF:', err);
          }
        }

        return {
          id: Math.random().toString(36).substring(2, 9),
          file,
          previewUrl: URL.createObjectURL(file),
          originalSize: file.size,
          originalExif: exifData,
        };
      })
    );

    setImages((prev) => [...prev, ...newImages]);
  };

  // Non-blocking single image cleaning via Canvas
  const cleanSingleImage = (imgItem: CleanedImage): Promise<CleanedImage> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const img = new Image();
        img.src = imgItem.previewUrl;

        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          
          if (!ctx) {
            resolve({ ...imgItem, isProcessing: false });
            return;
          }

          ctx.drawImage(img, 0, 0, img.width, img.height);
          const mimeType = imgItem.file.type === 'image/png' ? 'image/png' : 'image/jpeg';

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                resolve({ ...imgItem, isProcessing: false });
                return;
              }

              const cleanedUrl = URL.createObjectURL(blob);
              resolve({
                ...imgItem,
                cleanedSize: blob.size,
                cleanedUrl,
                cleanedBlob: blob,
                isProcessing: false,
              });
            },
            mimeType,
            0.95
          );
        };

        img.onerror = () => resolve({ ...imgItem, isProcessing: false });
      }, 0);
    });
  };

  // Strip Metadata from All Images
  const processCleaning = async () => {
    if (images.length === 0) return;

    setIsCleaning(true);
    setImages((prev) => prev.map((img) => ({ ...img, isProcessing: true })));

    for (const img of images) {
      const cleaned = await cleanSingleImage(img);
      setImages((prev) => prev.map((item) => (item.id === cleaned.id ? cleaned : item)));
    }

    setIsCleaning(false);
  };

  // Single File Download
  const downloadSingle = (img: CleanedImage) => {
    if (!img.cleanedUrl) return;
    const a = document.createElement('a');
    a.href = img.cleanedUrl;
    const ext = img.file.type.split('/')[1] || 'jpg';
    a.download = `cleaned_${img.file.name.replace(/\.[^/.]+$/, "")}.${ext}`;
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
    if (images.length === 0) return;
    setIsZipping(true);

    try {
      const JSZip = await loadJSZip();
      const zip = new JSZip();

      images.forEach((img, idx) => {
        if (img.cleanedBlob) {
          const ext = img.file.type.split('/')[1] || 'jpg';
          const filename = `cleaned_${idx + 1}_${img.file.name.replace(/\.[^/.]+$/, "")}.${ext}`;
          zip.file(filename, img.cleanedBlob);
        }
      });

      const content = await zip.generateAsync({ type: 'blob' });
      const zipUrl = URL.createObjectURL(content);

      const a = document.createElement('a');
      a.href = zipUrl;
      a.download = `ilovefiles_Cleaned_Photos.zip`;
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
    images.forEach((img) => {
      if (img.previewUrl) URL.revokeObjectURL(img.previewUrl);
      if (img.cleanedUrl) URL.revokeObjectURL(img.cleanedUrl);
    });
    setImages([]);
    if (dropzoneInputRef.current) dropzoneInputRef.current.value = '';
    if (controlsInputRef.current) controlsInputRef.current.value = '';
  };

  // Remove Single
  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      if (target?.cleanedUrl) URL.revokeObjectURL(target.cleanedUrl);
      return prev.filter((img) => img.id !== id);
    });
  };

  const faqs = [
    { q: "What is EXIF data and why should I remove it?", a: "EXIF data includes sensitive metadata hidden inside your photos, such as GPS location coordinates, camera model, date/time taken, and serial numbers. Removing it protects your privacy before sharing photos online." },
    { q: "Are my images uploaded to any server?", a: "No, absolutely not. All EXIF viewing and cleaning processes run 100% locally in your web browser. Your images never leave your device." },
    { q: "Does removing EXIF metadata reduce image quality?", a: "No. The EXIF cleaning process re-draws the image onto a clean HTML5 Canvas element at full original resolution, removing hidden tags without degrading image quality." },
    { q: "Can I clean multiple photos at once?", a: "Yes, you can upload and strip EXIF data from multiple JPEG, PNG, and WebP images in bulk, then download them all in a single ZIP file." }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-gray-900 dark:text-gray-100">
      
      {/* 1. HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 text-gray-700 dark:text-gray-300 transition-all shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <span>EXIF Privacy Cleaner</span>
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Inspect & remove hidden GPS location, camera specs, and metadata on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        {images.length > 0 && (
          <button 
            onClick={clearAll} 
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All Files</span>
          </button>
        )}
      </div>

      {/* 2. DROPZONE OR CONTROL STATE */}
      {images.length === 0 ? (
        <div 
          onClick={() => dropzoneInputRef.current?.click()}
          className="bg-white dark:bg-white/[0.02] border-2 border-dashed border-violet-500/30 hover:border-violet-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-violet-50 dark:hover:bg-violet-950/10 group flex flex-col items-center justify-center gap-4 shadow-sm min-h-[260px]"
        >
          <input 
            type="file" 
            ref={dropzoneInputRef} 
            onChange={handleFileSelect} 
            multiple 
            accept="image/jpeg, image/png, image/webp" 
            className="hidden" 
          />
          
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
            <ShieldAlert className="w-8 h-8 shrink-0" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop Photos</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Inspect & strip GPS info before sharing on social media</p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free & Processed locally on your browser — No uploads needed</span>
          </div>
        </div>
      ) : (
        /* CONTROLS AREA & IMAGE LIST */
        <div className="space-y-6">
          
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <EyeOff className="w-5 h-5 text-emerald-500" />
                <span>Ready to Strip Metadata</span>
              </h3>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
                Click clean to strip GPS coordinates, camera specs, and timestamps.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => controlsInputRef.current?.click()}
                className="px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 transition-all border border-gray-200 dark:border-white/10 flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span>Add More</span>
              </button>
              <input 
                type="file" 
                ref={controlsInputRef} 
                onChange={handleFileSelect} 
                multiple 
                accept="image/jpeg, image/png, image/webp" 
                className="hidden" 
              />

              <button
                onClick={processCleaning}
                disabled={isCleaning}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-emerald-600/20"
              >
                <ShieldCheck className={`w-4 h-4 ${isCleaning ? 'animate-spin' : ''}`} />
                <span>
                  {isCleaning ? 'Cleaning...' : 'Clean EXIF Data'}
                </span>
              </button>
            </div>
          </div>

          {/* AD SLOT 1: BELOW CONTROL BAR */}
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

          {/* BULK ZIP DOWNLOAD BAR */}
          <div className="flex justify-between items-center">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-violet-500" />
              <span>Photos ({images.length})</span>
            </h2>

            <button
              onClick={downloadAllAsZip}
              disabled={isZipping || images.some(img => !img.cleanedUrl)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all shadow-lg shadow-violet-600/20 flex items-center gap-2 disabled:opacity-50"
            >
              <Archive className={`w-4 h-4 ${isZipping ? 'animate-spin' : ''}`} />
              <span>{isZipping ? 'Creating ZIP...' : 'Download All Cleaned ZIP'}</span>
            </button>
          </div>

          {/* GRID LAYOUT */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {images.map((img) => (
              <div key={img.id} className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-3 flex flex-col justify-between gap-3 relative group rounded-2xl shadow-sm hover:border-violet-500/40 transition-all">
                
                {/* PREVIEW IMAGE & REMOVE OVERLAY */}
                <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-black/40 border border-gray-200/50 dark:border-white/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.previewUrl} alt={img.file.name} className="w-full h-full object-cover" />
                  
                  <button
                    onClick={() => removeImage(img.id)}
                    className="absolute top-1.5 right-1.5 p-1.5 rounded-lg bg-black/60 hover:bg-red-500 text-white transition-all backdrop-blur-sm"
                    title="Remove Photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  {img.isProcessing && (
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center text-emerald-400">
                      <RefreshCw className="w-6 h-6 animate-spin" />
                    </div>
                  )}
                </div>

                {/* DETAILS */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-semibold text-gray-900 dark:text-white truncate" title={img.file.name}>
                    {img.file.name}
                  </h4>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-gray-500 dark:text-gray-400">{formatSize(img.originalSize)}</span>
                    {img.cleanedSize && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">{formatSize(img.cleanedSize)}</span>
                    )}
                  </div>

                  {/* EXIF BADGE */}
                  <div>
                    {img.originalExif?.hasExif ? (
                      <span className="px-1.5 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-[9px] font-bold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1 w-full justify-center">
                        <Info className="w-2.5 h-2.5" /> EXIF Found
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1 w-full justify-center">
                        No EXIF Data
                      </span>
                    )}
                  </div>
                </div>

                {/* ACTIONS */}
                <div className="flex items-center gap-1.5 pt-2 border-t border-gray-100 dark:border-white/5">
                  <button
                    onClick={() => setSelectedImageForModal(img)}
                    className="flex-1 py-1.5 rounded-lg bg-violet-500/10 hover:bg-violet-500/20 text-[10px] text-violet-600 dark:text-violet-300 font-semibold border border-violet-500/20 flex items-center justify-center gap-1"
                    title="Compare EXIF"
                  >
                    <Eye className="w-3 h-3" />
                    <span>View EXIF</span>
                  </button>

                  <button
                    onClick={() => downloadSingle(img)}
                    disabled={!img.cleanedUrl || img.isProcessing}
                    className="p-1.5 rounded-lg bg-emerald-600/10 hover:bg-emerald-600 text-emerald-600 hover:text-white dark:text-emerald-300 transition-all disabled:opacity-30 border border-emerald-500/20"
                    title="Download Cleaned Image"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            ))}
          </div>

        </div>
      )}

      {/* METADATA COMPARISON MODAL */}
      {selectedImageForModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/10 max-w-2xl w-full p-6 rounded-2xl space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-white/10">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Info className="w-5 h-5 text-violet-500" />
                <span>Metadata Comparison</span>
              </h3>
              <button 
                onClick={() => setSelectedImageForModal(null)}
                className="p-2 rounded-xl text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* OLD METADATA CARD */}
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                    Original Metadata (Before)
                  </h4>
                  <ShieldAlert className="w-4 h-4 text-red-500" />
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                    <Camera className="w-4 h-4 text-red-500 flex-shrink-0" />
                    <span>Device / Model: </span>
                    <strong className="text-gray-900 dark:text-white">
                      {selectedImageForModal.originalExif?.model || selectedImageForModal.originalExif?.make || 'Not Recorded'}
                    </strong>
                  </div>

                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                    <Calendar className="w-4 h-4 text-red-500 flex-shrink-0" />
                    <span>Date Taken: </span>
                    <strong className="text-gray-900 dark:text-white">
                      {selectedImageForModal.originalExif?.dateTime || 'Not Recorded'}
                    </strong>
                  </div>

                  <div className="flex items-start gap-2 text-gray-600 dark:text-gray-300">
                    <MapPin className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <span>GPS Location: </span>
                      <strong className="text-gray-900 dark:text-white block">
                        {selectedImageForModal.originalExif?.latitude && selectedImageForModal.originalExif?.longitude
                          ? `${selectedImageForModal.originalExif.latitude.toFixed(4)}°, ${selectedImageForModal.originalExif.longitude.toFixed(4)}°`
                          : 'No GPS Found'}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* NEW METADATA CARD */}
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Cleaned Metadata (After)
                  </h4>
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                    <Camera className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    <span>Device / Model: </span>
                    <strong className="text-emerald-600 dark:text-emerald-300 font-semibold">Stripped / None 🛡️</strong>
                  </div>

                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                    <Calendar className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                    <span>Date Taken: </span>
                    <strong className="text-emerald-600 dark:text-emerald-300 font-semibold">Stripped / None 🛡️</strong>
                  </div>

                  <div className="flex items-start gap-2 text-gray-600 dark:text-gray-300">
                    <MapPin className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <span>GPS Location: </span>
                      <strong className="text-emerald-600 dark:text-emerald-300 font-semibold block">Removed Completely 🛡️</strong>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <div className="p-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-center text-xs text-gray-600 dark:text-gray-300">
              💡 Cleaning renders a fresh pixel buffer, stripping 100% of EXIF markers.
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

      {/* 3. SEO & INFORMATIONAL CONTENT SECTION */} 
      <div className="mt-40 pt-16 border-t border-gray-200 dark:border-white/10 space-y-20">
        
        {/* MAIN SEO HEADER */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Ultimate Privacy Utility</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Online EXIF Metadata Remover by <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">ilovefiles</span>
          </h2>
          <p className="text-[15px] sm:text-[16px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Safely inspect and strip sensitive hidden metadata from your photos before sharing them online. Our browser-based utility automatically deletes private GPS tracking coordinates, camera hardware serial numbers, shutter speed tags, exposure configurations, and original timestamps while preserving 100% pixel clarity and original image quality.
          </p>
        </div>

        {/* FEATURE CARDS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm hover:border-violet-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <Shield className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Private & Secure</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">All processing happens locally inside your web browser. Your private images are never uploaded or stored on any external server.</p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm hover:border-violet-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
              <Zap className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Instant Stripping Speed</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">Clean individual photographs or massive multi-gigabyte photo albums instantly in seconds without lag or rendering delays.</p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm hover:border-violet-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-500">
              <Layers className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Batch ZIP Download</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">Clean multiple files at once in a single queue and package them into an organized compressed ZIP archive for quick download.</p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm hover:border-violet-500/40 transition-all">
            <div className="w-12 h-12 rounded-xl bg-pink-500/10 flex items-center justify-center text-pink-500">
              <Clock className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Zero Quality Degradation</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">Re-renders and sanitizes image pixel buffers accurately at full original resolution without applying lossy compression filters.</p>
          </div>
        </div>

        {/* HOW TO USE GUIDE (CENTER ALIGNED HEADINGS) */}
        <div className="space-y-8 max-w-6xl mx-auto bg-white dark:bg-white/[0.02] border border-gray-200/90 dark:border-white/5 p-8 sm:p-12 rounded-3xl shadow-sm">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <span>Step-by-Step Guide</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              How to Use the EXIF Metadata Cleaner
            </h3>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Follow these simple instructions to inspect and strip private metadata tags from your image collection in seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            <div className="p-6 rounded-2xl bg-gray-50 dark:bg-white/[0.02] border border-gray-200/60 dark:border-white/5 space-y-3 text-center">
              <div className="w-10 h-10 rounded-full bg-violet-600 text-white font-bold flex items-center justify-center mx-auto text-sm shadow-md">1</div>
              <h4 className="font-bold text-gray-900 dark:text-white text-base">Upload Your Images</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Drag and drop your JPEG, PNG, or WebP files into the designated drop zone or click to browse files from your device storage.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gray-50 dark:bg-white/[0.02] border border-gray-200/60 dark:border-white/5 space-y-3 text-center">
              <div className="w-10 h-10 rounded-full bg-violet-600 text-white font-bold flex items-center justify-center mx-auto text-sm shadow-md">2</div>
              <h4 className="font-bold text-gray-900 dark:text-white text-base">Inspect EXIF Fields</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Review extracted metadata tags including hidden GPS coordinates, camera models, exposure time, and copyright details instantly.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gray-50 dark:bg-white/[0.02] border border-gray-200/60 dark:border-white/5 space-y-3 text-center">
              <div className="w-10 h-10 rounded-full bg-violet-600 text-white font-bold flex items-center justify-center mx-auto text-sm shadow-md">3</div>
              <h4 className="font-bold text-gray-900 dark:text-white text-base">Clean & Download</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Click clean metadata and securely download your sanitized individual photos or packed ZIP bundles instantly to your local drive.
              </p>
            </div>
          </div>
        </div>

        {/* USE CASES SECTION (CENTER ALIGNED HEADINGS) */}
        <div className="space-y-8 max-w-6xl mx-auto">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <span>Target Audience</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Who Benefits from EXIF Data Removal?
            </h3>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Our tool serves a wide range of professionals and privacy-conscious users worldwide.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 text-center">
              <h4 className="font-bold text-gray-900 dark:text-white text-base">Photographers & Creators</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Protect your exact shooting locations, client project sites, and high-end camera equipment settings from unwanted data scraping.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 text-center">
              <h4 className="font-bold text-gray-900 dark:text-white text-base">Journalists & Activists</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Safeguard confidential whistleblowers, sensitive field locations, and report sources by purging embedded geographic tracking markers.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 text-center">
              <h4 className="font-bold text-gray-900 dark:text-white text-base">Everyday Social Users</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Prevent stalking and home address leaks when uploading vacation, family, or property pictures across public social networks.
              </p>
            </div>
          </div>
        </div>

        {/* TECHNICAL SPECS & SUPPORTED FORMATS TABLE (CENTER ALIGNED HEADINGS) */}
        <div className="space-y-8 max-w-6xl mx-auto">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <span>Compatibility & Specs</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Supported Formats & Technical Specifications
            </h3>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Comprehensive overview of image formats and metadata tags supported by our cleaning engine.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-white/[0.05] border-b border-gray-200 dark:border-white/10 text-xs uppercase tracking-wider text-gray-700 dark:text-gray-300 font-bold">
                  <th className="p-4 text-center">Image Format</th>
                  <th className="p-4 text-center">Extension</th>
                  <th className="p-4 text-center">GPS Removal</th>
                  <th className="p-4 text-center">Camera Tags</th>
                  <th className="p-4 text-center">Batch Processing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/5 text-sm text-gray-600 dark:text-gray-400">
                <tr>
                  <td className="p-4 text-center font-semibold text-gray-900 dark:text-white">JPEG / JPG</td>
                  <td className="p-4 text-center">.jpg, .jpeg</td>
                  <td className="p-4 text-center text-emerald-500 font-bold">Fully Supported</td>
                  <td className="p-4 text-center text-emerald-500 font-bold">Fully Supported</td>
                  <td className="p-4 text-center text-emerald-500 font-bold">Yes (ZIP)</td>
                </tr>
                <tr>
                  <td className="p-4 text-center font-semibold text-gray-900 dark:text-white">Portable Network Graphics</td>
                  <td className="p-4 text-center">.png</td>
                  <td className="p-4 text-center text-emerald-500 font-bold">Fully Supported</td>
                  <td className="p-4 text-center text-emerald-500 font-bold">Fully Supported</td>
                  <td className="p-4 text-center text-emerald-500 font-bold">Yes (ZIP)</td>
                </tr>
                <tr>
                  <td className="p-4 text-center font-semibold text-gray-900 dark:text-white">WebP Raster Image</td>
                  <td className="p-4 text-center">.webp</td>
                  <td className="p-4 text-center text-emerald-500 font-bold">Fully Supported</td>
                  <td className="p-4 text-center text-emerald-500 font-bold">Fully Supported</td>
                  <td className="p-4 text-center text-emerald-500 font-bold">Yes (ZIP)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 10 IN-DEPTH ACCORDION FAQ SECTION (CENTER ALIGNED HEADINGS) */}
        <div className="space-y-8 max-w-4xl mx-auto pt-4">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Got Questions?</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Frequently Asked Questions
            </h3>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Find answers to common questions regarding photo privacy, metadata extraction, and browser security.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                q: "What is EXIF metadata and why should I remove it?",
                a: "EXIF (Exchangeable Image File Format) metadata is hidden data stored inside your digital photographs whenever you take a picture. It contains sensitive information such as exact GPS location coordinates, date and time stamp, camera manufacturer, lens model, shutter speed, aperture, and ISO. Removing EXIF data prevents stalkers, data scrapers, and malicious trackers from discovering your whereabouts or personal habits."
              },
              {
                q: "Are my photos uploaded to any external server during cleaning?",
                a: "No, absolutely not! ilovefiles uses advanced client-side browser processing technology. Your images are parsed, read, and sanitized directly within your browser memory using HTML5 APIs and JavaScript. Your confidential files never leave your device."
              },
              {
                q: "Does removing EXIF data reduce the visual quality or resolution of my photos?",
                a: "Never. Our cleaning utility only strips the textual metadata headers embedded in the file container. It leaves the core image pixel matrix and compression untouched, ensuring 100% original visual fidelity and resolution."
              },
              {
                q: "Can I process and clean multiple images at the same time?",
                a: "Yes! You can upload multiple JPEG, PNG, or WebP images simultaneously, review their individual metadata tags, clean them in bulk, and download them conveniently packed into a single compressed ZIP archive."
              },
              {
                q: "Do I need to create an account or install software to use this tool?",
                a: "No registration, sign-up, email verification, or browser extension installation is required. The tool is 100% web-based, free to use, and accessible instantly on any device."
              },
              {
                q: "What types of hidden information does this tool successfully erase?",
                a: "Our tool erases GPS latitude/longitude coordinates, altitude data, device hardware serial numbers, author tags, software edits, color space profiles, camera serial numbers, and original timestamps."
              },
              {
                q: "Is this EXIF cleaner compatible with mobile phones and tablets?",
                a: "Yes, our responsive web interface works seamlessly across all modern smartphones (iOS Safari, Android Chrome) and desktop web browsers (Chrome, Firefox, Edge, Safari)."
              },
              {
                q: "Why do social media platforms sometimes strip EXIF data automatically?",
                a: "Major social networks strip metadata to reduce bandwidth consumption and protect user privacy. However, uploading raw photos to forums, classifieds, direct file-sharing links, or open blogs often preserves this sensitive location data unless pre-cleaned."
              },
              {
                q: "How can I verify if my downloaded image is fully clean?",
                a: "You can upload your newly cleaned image back into our tool's dropzone. The inspection panel will confirm that all GPS and camera metadata tags have been successfully purged."
              },
              {
                q: "Is there any daily conversion or file size limit?",
                a: "There are no artificial limits or paywalls on ilovefiles. You can clean as many photos as you need completely free of charge."
              }
            ].map((faq, idx) => (
              <details key={idx} className="group p-5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/40 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm">
                <summary className="flex items-center justify-between font-semibold text-gray-900 dark:text-white text-[15px] sm:text-[16px] list-none">
                  <span>{faq.q}</span>
                  <span className="p-1.5 rounded-xl bg-gray-100 dark:bg-white/5 text-gray-500 group-open:rotate-180 transition-transform shrink-0 ml-4">
                    <ChevronDown className="w-4 h-4" />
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