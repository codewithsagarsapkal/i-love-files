'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, Archive, 
  ArrowLeft, ShieldCheck, ShieldAlert, Zap, EyeOff, Check,
  Info, Camera, MapPin, Calendar, X, Eye
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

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
  
  // Universal Upgrade Modal States
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const dropzoneInputRef = useRef<HTMLInputElement>(null);
  const controlsInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  // Format bytes helper
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Standard Limit Check Logic matching PDF Splitter & Image Compressor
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

  // Strip EXIF metadata via Canvas re-rendering
  const cleanSingleImage = (imgItem: CleanedImage): Promise<CleanedImage> => {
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
    });
  };

  // Strip Metadata from All Images
  const processCleaning = async () => {
    if (images.length === 0) return;

    const canProceed = await checkAndConsumeLimit(images.length);
    if (!canProceed) return;

    setIsCleaning(true);

    setImages((prev) => prev.map((img) => ({ ...img, isProcessing: true })));

    const updatedImages = await Promise.all(
      images.map((img) => cleanSingleImage(img))
    );

    setImages(updatedImages);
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
    setImages([]);
  };

  // Remove Single
  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>EXIF Privacy Cleaner</span>
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Inspect & remove hidden GPS location, device info, dates & camera metadata from photos.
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

      {/* DROPZONE */}
      {images.length === 0 ? (
        <div 
          onClick={() => dropzoneInputRef.current?.click()}
          className="glass-card border-2 border-dashed border-emerald-500/30 hover:border-emerald-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-emerald-950/10 group space-y-4"
        >
          <input 
            type="file" 
            ref={dropzoneInputRef} 
            onChange={handleFileSelect} 
            multiple 
            accept="image/jpeg, image/png, image/webp" 
            className="hidden" 
          />
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400 group-hover:scale-110 transition-transform">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select or Drag & Drop Photos</h3>
            <p className="text-xs text-gray-400">Inspect & strip GPS info before sharing on social media</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>Processed 100% locally on your browser</span>
          </div>
        </div>
      ) : (
        /* CONTROLS & CLEAN LIST */
        <div className="space-y-6">
          
          <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <EyeOff className="w-5 h-5 text-emerald-400" />
                <span>Ready to Strip Metadata</span>
              </h3>
              <p className="text-xs text-gray-400">
                Click clean to strip GPS coordinates, camera specs, and timestamps.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => controlsInputRef.current?.click()}
                className="px-4 py-2.5 rounded-xl glass-card hover:bg-white/10 text-xs font-semibold text-gray-300 transition-all border border-white/10 flex items-center gap-2"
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
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-emerald-600/20"
              >
                <ShieldCheck className={`w-4 h-4 ${isCleaning ? 'animate-spin' : ''}`} />
                <span className="transition-all duration-300">
                  {isCleaning ? 'Cleaning...' : 'Clean EXIF Data'}
                </span>
              </button>
            </div>
          </div>

          {/* BULK ZIP DOWNLOAD */}
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Photos ({images.length})</span>
            </h2>

            <button
              onClick={downloadAllAsZip}
              disabled={isZipping || images.some(img => !img.cleanedUrl)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-semibold hover:opacity-90 transition-all shadow-lg shadow-emerald-600/20 flex items-center gap-2 disabled:opacity-50"
            >
              <Archive className={`w-4 h-4 ${isZipping ? 'animate-spin' : ''}`} />
              <span>{isZipping ? 'Creating ZIP...' : 'Download All Cleaned ZIP'}</span>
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
                    <h4 className="text-sm font-semibold text-white truncate max-w-[180px] sm:max-w-[250px]">
                      {img.file.name}
                    </h4>
                    
                    {/* EXIF BADGE */}
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-400">{formatSize(img.originalSize)}</span>
                      {img.originalExif?.hasExif ? (
                        <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[10px] font-bold text-amber-400 flex items-center gap-1">
                          <Info className="w-3 h-3" /> Hidden Metadata Detected
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-400">
                          No EXIF Data
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  
                  {/* VIEW METADATA COMPARISON BUTTON */}
                  <button
                    onClick={() => setSelectedImageForModal(img)}
                    className="px-3 py-1.5 rounded-lg glass-card hover:bg-white/10 text-xs text-indigo-300 font-semibold border border-indigo-500/20 flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Old vs New Metadata</span>
                  </button>

                  {img.isProcessing ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-400 animate-pulse">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Stripping EXIF...</span>
                    </div>
                  ) : img.cleanedSize ? (
                    <div className="text-right">
                      <div className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Cleaned</span>
                      </div>
                      <span className="text-[11px] text-gray-400">
                        {formatSize(img.cleanedSize)}
                      </span>
                    </div>
                  ) : null}

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => downloadSingle(img)}
                      disabled={!img.cleanedUrl || img.isProcessing}
                      className="p-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white transition-all disabled:opacity-40 border border-emerald-500/30"
                      title="Download Safe Photo"
                    >
                      <Download className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => removeImage(img.id)}
                      className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all border border-red-500/20"
                      title="Remove Photo"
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

      {/* METADATA COMPARISON MODAL */}
      {selectedImageForModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-card max-w-2xl w-full p-6 rounded-2xl border border-white/10 space-y-6 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Info className="w-5 h-5 text-indigo-400" />
                <span>Metadata Comparison</span>
              </h3>
              <button 
                onClick={() => setSelectedImageForModal(null)}
                className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* OLD METADATA CARD */}
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-red-400">
                    Original Metadata (Before)
                  </h4>
                  <ShieldAlert className="w-4 h-4 text-red-400" />
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-gray-300">
                    <Camera className="w-4 h-4 text-red-400 flex-shrink-0" />
                    <span>Device / Model: </span>
                    <strong className="text-white">
                      {selectedImageForModal.originalExif?.model || selectedImageForModal.originalExif?.make || 'Not Recorded'}
                    </strong>
                  </div>

                  <div className="flex items-center gap-2 text-gray-300">
                    <Calendar className="w-4 h-4 text-red-400 flex-shrink-0" />
                    <span>Date Taken: </span>
                    <strong className="text-white">
                      {selectedImageForModal.originalExif?.dateTime || 'Not Recorded'}
                    </strong>
                  </div>

                  <div className="flex items-start gap-2 text-gray-300">
                    <MapPin className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span>GPS Location: </span>
                      <strong className="text-white block">
                        {selectedImageForModal.originalExif?.latitude && selectedImageForModal.originalExif?.longitude
                          ? `${selectedImageForModal.originalExif.latitude.toFixed(4)}°, ${selectedImageForModal.originalExif.longitude.toFixed(4)}°`
                          : 'No GPS Found'}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* NEW METADATA CARD */}
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Cleaned Metadata (After)
                  </h4>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 text-gray-300">
                    <Camera className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Device / Model: </span>
                    <strong className="text-emerald-300 font-semibold">Stripped / None 🛡️</strong>
                  </div>

                  <div className="flex items-center gap-2 text-gray-300">
                    <Calendar className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>Date Taken: </span>
                    <strong className="text-emerald-300 font-semibold">Stripped / None 🛡️</strong>
                  </div>

                  <div className="flex items-start gap-2 text-gray-300">
                    <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <span>GPS Location: </span>
                      <strong className="text-emerald-300 font-semibold block">Removed Completely 🛡️</strong>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center text-xs text-gray-300">
              💡 Cleaning renders a fresh pixel buffer, stripping 100% of EXIF markers.
            </div>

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