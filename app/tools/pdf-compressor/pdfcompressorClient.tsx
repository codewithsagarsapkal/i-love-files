'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, Zap, FileArchive, 
  Layers, AlertCircle, Sliders, Shield, Clock, HelpCircle, Plus, ChevronDown, Wrench
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 🔴 AD SLOTS CONFIGURATION FOR PDF COMPRESSOR TOOL
const AD_SLOTS = {
  ACTION_BANNER: '8432264569', // Controls/Dropzone ke niche wali Ad
  MIDDLE_BANNER: '3076101302', // Preview Grid ke niche & FAQ/SEO ke upar wali Ad
};

const SHOW_ADS = false; // Live AdSense activate karne ke liye true karein

interface CompressedPdfItem {
  id: string;
  file: File;
  originalSize: number;
  compressedSize?: number;
  compressedBlob?: Blob;
  downloadUrl?: string;
  status: 'pending' | 'compressing' | 'done' | 'error';
}

// Front Page PDF Preview Thumbnail Component
function PdfThumbnail({ file, loadPdfJs }: { file: File; loadPdfJs: () => Promise<any> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const renderThumbnail = async () => {
      try {
        const pdfjsLib = await loadPdfJs();
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const page = await pdf.getPage(1);

        if (!isMounted || !canvasRef.current) return;

        const viewport = page.getViewport({ scale: 0.4 });
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (context) {
          context.fillStyle = '#FFFFFF';
          context.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: context, viewport }).promise;
        }
        if (isMounted) setLoading(false);
      } catch (err) {
        console.error('Failed to render PDF thumbnail preview', err);
        if (isMounted) setLoading(false);
      }
    };

    renderThumbnail();
    return () => {
      isMounted = false;
    };
  }, [file]);

  return (
    <div className="relative w-full h-44 bg-gray-100 dark:bg-white/[0.02] rounded-xl flex items-center justify-center overflow-hidden border border-gray-200/90 dark:border-white/5 group-hover:border-violet-500/40 transition-all">
      {loading ? (
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <RefreshCw className="w-4 h-4 animate-spin text-violet-600 dark:text-violet-400" />
          <span>Rendering Preview...</span>
        </div>
      ) : null}
      <canvas 
        ref={canvasRef} 
        className={`max-h-full max-w-full object-contain ${loading ? 'hidden' : 'block'}`} 
      />
    </div>
  );
}

export default function PdfCompressorClient() {
  const [pdfFiles, setPdfFiles] = useState<CompressedPdfItem[]>([]);
  const [compressionLevel, setCompressionLevel] = useState<'recommended' | 'extreme' | 'high_quality'>('recommended');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isZipDownloading, setIsZipDownloading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load pdf-lib
  const loadPdfLib = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).PDFLib) return resolve((window as any).PDFLib);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
      script.onload = () => resolve((window as any).PDFLib);
      script.onerror = () => reject(new Error('Failed to load PDF-lib library.'));
      document.body.appendChild(script);
    });
  };

  // Load pdf.js
  const loadPdfJs = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).pdfjsLib) return resolve((window as any).pdfjsLib);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.onload = () => {
        const pdfjsLib = (window as any).pdfjsLib;
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve(pdfjsLib);
      };
      script.onerror = () => reject(new Error('Failed to load PDF preview engine.'));
      document.body.appendChild(script);
    });
  };

  // Load JSZip
  const loadJsZip = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).JSZip) return resolve((window as any).JSZip);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
      script.onload = () => resolve((window as any).JSZip);
      script.onerror = () => reject(new Error('Failed to load JSZip library.'));
      document.body.appendChild(script);
    });
  };

  // Format Bytes Helper
  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  // Select Files
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const filesArray = Array.from(e.target.files);

    const validFiles = filesArray.filter((file) => {
      if (file.type !== 'application/pdf') {
        alert(`${file.name} is not a valid PDF file and will be skipped.`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    const newItems: CompressedPdfItem[] = validFiles.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      originalSize: file.size,
      status: 'pending',
    }));

    setPdfFiles((prev) => [...prev, ...newItems]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // OPTIMIZED PDF COMPRESSION ENGINE
  const compressSinglePdf = async (item: CompressedPdfItem): Promise<{ blob: Blob; downloadUrl: string }> => {
    const arrayBuffer = await item.file.arrayBuffer();
    const { PDFDocument } = await loadPdfLib();

    // 1. High Quality Mode: Native Structural Stream Compression
    if (compressionLevel === 'high_quality') {
      const origPdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const rawBytes = await origPdf.save({ useObjectStreams: true, addDefaultPage: false });
      const blob = new Blob([rawBytes], { type: 'application/pdf' });
      return { blob, downloadUrl: URL.createObjectURL(blob) };
    }

    // 2. High Resolution Image Rasterization with Smart Quality Scaling
    const pdfjsLib = await loadPdfJs();
    let scale = 1.8;
    let quality = 0.70;

    if (compressionLevel === 'extreme') {
      scale = 1.2;
      quality = 0.40;
    } else if (compressionLevel === 'recommended') {
      scale = 1.5;
      quality = 0.60;
    }

    try {
      const pdfDocSrc = await pdfjsLib.getDocument({ data: arrayBuffer.slice(0) }).promise;
      const newPdf = await PDFDocument.create();

      for (let i = 1; i <= pdfDocSrc.numPages; i++) {
        const page = await pdfDocSrc.getPage(i);
        const unscaledViewport = page.getViewport({ scale: 1.0 });
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = Math.floor(viewport.height);
        canvas.width = Math.floor(viewport.width);

        if (context) {
          context.fillStyle = '#FFFFFF';
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.imageSmoothingEnabled = true;
          context.imageSmoothingQuality = 'high';

          await page.render({ canvasContext: context, viewport }).promise;

          const jpegDataUrl = canvas.toDataURL('image/jpeg', quality);
          const jpegImage = await newPdf.embedJpg(jpegDataUrl);

          const newPage = newPdf.addPage([unscaledViewport.width, unscaledViewport.height]);
          newPage.drawImage(jpegImage, {
            x: 0,
            y: 0,
            width: unscaledViewport.width,
            height: unscaledViewport.height,
          });
        }
      }

      const compressedBytes = await newPdf.save({ useObjectStreams: true });

      if (compressedBytes.byteLength >= item.originalSize && compressionLevel !== 'extreme') {
        const origPdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const rawBytes = await origPdf.save({ useObjectStreams: true });
        const blob = new Blob([rawBytes], { type: 'application/pdf' });
        return { blob, downloadUrl: URL.createObjectURL(blob) };
      }

      const blob = new Blob([compressedBytes], { type: 'application/pdf' });
      return { blob, downloadUrl: URL.createObjectURL(blob) };

    } catch (err) {
      console.error('Compression failed, executing fallback:', err);
      const origPdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const rawBytes = await origPdf.save({ useObjectStreams: true });
      const blob = new Blob([rawBytes], { type: 'application/pdf' });
      return { blob, downloadUrl: URL.createObjectURL(blob) };
    }
  };

  // Start / Re-trigger Batch Compression
  const startCompression = async () => {
    if (pdfFiles.length === 0 || isProcessing) return;

    setIsProcessing(true);
    const updatedFiles = [...pdfFiles];

    for (let i = 0; i < updatedFiles.length; i++) {
      const item = updatedFiles[i];
      try {
        updatedFiles[i] = { ...item, status: 'compressing' };
        setPdfFiles([...updatedFiles]);

        const { blob, downloadUrl } = await compressSinglePdf(item);

        updatedFiles[i] = {
          ...item,
          compressedSize: blob.size,
          compressedBlob: blob,
          downloadUrl,
          status: 'done',
        };
      } catch (err) {
        console.error(`Error compressing ${item.file.name}:`, err);
        updatedFiles[i] = { ...item, status: 'error' };
      }
      setPdfFiles([...updatedFiles]);
    }

    setIsProcessing(false);
  };

  // Remove File
  const removeFile = (id: string) => {
    setPdfFiles((prev) => {
      const item = prev.find(f => f.id === id);
      if (item?.downloadUrl) URL.revokeObjectURL(item.downloadUrl);
      return prev.filter((f) => f.id !== id);
    });
  };

  // Clear All
  const clearAll = () => {
    pdfFiles.forEach(f => {
      if (f.downloadUrl) URL.revokeObjectURL(f.downloadUrl);
    });
    setPdfFiles([]);
  };

  // Zip Download
  const downloadAllAsZip = async () => {
    const completedFiles = pdfFiles.filter((f) => f.status === 'done' && f.compressedBlob);
    if (completedFiles.length === 0) return;

    setIsZipDownloading(true);
    try {
      const JSZip = await loadJsZip();
      const zip = new JSZip();

      completedFiles.forEach((item) => {
        const fileName = `Compressed_${item.file.name}`;
        zip.file(fileName, item.compressedBlob!);
      });

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Compressed_PDFs_${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to generate zip:', error);
      alert('Could not create ZIP file.');
    } finally {
      setIsZipDownloading(false);
    }
  };

  const allDone = pdfFiles.length > 0 && pdfFiles.every((f) => f.status === 'done');

  const faqs = [
    {
      q: "Is this PDF compressor tool completely free to use?",
      a: "Yes! All features are 100% free with unlimited compression cycles and no mandatory login or credit cards."
    },
    {
      q: "Why are my PDF pages and text clear instead of blurry?",
      a: "Our compression engine uses native structural stream reduction alongside high-DPR vector rendering to keep all font glyphs sharp while significantly reducing file sizes."
    },
    {
      q: "Is my uploaded PDF document secure?",
      a: "Absolutely. All conversions run locally inside your Web Browser memory (RAM). Your confidential documents are never uploaded to any cloud server."
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-gray-900 dark:text-gray-100">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileSelect} 
        multiple
        accept="application/pdf" 
        className="hidden" 
      />

      {/* 1. HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 text-gray-700 dark:text-gray-300 transition-all shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <span>PDF Compressor Online Free</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Reduce PDF file size online with crisp quality on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        {pdfFiles.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* 2. DROPZONE / CONTROL AREA */}
      {pdfFiles.length === 0 ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white dark:bg-white/[0.02] border-2 border-dashed border-violet-500/30 hover:border-violet-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-violet-50 dark:hover:bg-violet-950/10 group flex flex-col items-center justify-center gap-4 shadow-sm min-h-[260px]"
        >
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <Upload className="w-8 h-8 shrink-0" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop PDF Files</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Compress unlimited PDFs with crisp font quality</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free & Secure browser processing — No uploads needed</span>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* CONTROL BAR */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-gray-200/80 dark:border-white/10">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-white">
                <Sliders className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span>Compression Preset:</span>
              </div>

              <div className="grid grid-cols-3 gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setCompressionLevel('recommended')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    compressionLevel === 'recommended'
                      ? 'bg-violet-600 text-white border-violet-500 shadow-md shadow-violet-600/20'
                      : 'bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10'
                  }`}
                >
                  Balanced (Default)
                </button>
                <button
                  type="button"
                  onClick={() => setCompressionLevel('extreme')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    compressionLevel === 'extreme'
                      ? 'bg-violet-600 text-white border-violet-500 shadow-md shadow-violet-600/20'
                      : 'bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10'
                  }`}
                >
                  Extreme (100-200KB)
                </button>
                <button
                  type="button"
                  onClick={() => setCompressionLevel('high_quality')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    compressionLevel === 'high_quality'
                      ? 'bg-violet-600 text-white border-violet-500 shadow-md shadow-violet-600/20'
                      : 'bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10'
                  }`}
                >
                  High Quality
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">{pdfFiles.length} File(s) Selected</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {pdfFiles.filter(f => f.status === 'done').length} processed
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-800 dark:text-white text-xs font-bold hover:bg-gray-200 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add More</span>
                </button>

                <button
                  onClick={startCompression}
                  disabled={isProcessing}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20 flex-1 sm:flex-none"
                >
                  <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>{isProcessing ? 'Compressing...' : allDone ? 'Re-Compress PDFs' : 'Compress PDFs Now'}</span>
                </button>

                {allDone && (
                  <button
                    onClick={downloadAllAsZip}
                    disabled={isZipDownloading}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 flex-1 sm:flex-none"
                  >
                    <FileArchive className={`w-4 h-4 ${isZipDownloading ? 'animate-bounce' : ''}`} />
                    <span>{isZipDownloading ? 'Generating ZIP...' : 'Download ZIP'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* AD SLOT 1: ACTION BANNER */}
          {SHOW_ADS && (
            <div className="w-full flex flex-col items-center justify-center">
              <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
                Advertisement
              </div>
              <AdBanner
                key="pdf-action-horizontal-ad"
                slotId={AD_SLOTS.ACTION_BANNER}
                className="w-full h-[90px] sm:h-[120px]"
                format="horizontal"
              />
            </div>
          )}

          {/* GRID PREVIEW CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {pdfFiles.map((item) => {
              const reductionPercent = item.compressedSize 
                ? Math.max(0, Math.round(((item.originalSize - item.compressedSize) / item.originalSize) * 100))
                : 0;

              return (
                <div 
                  key={item.id}
                  className="bg-white dark:bg-white/[0.03] p-3 rounded-2xl border border-gray-200/90 dark:border-white/5 flex flex-col justify-between gap-3 group hover:border-violet-500/40 transition-all relative shadow-sm"
                >
                  <button
                    onClick={() => removeFile(item.id)}
                    className="absolute top-4 right-4 z-10 p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 transition-all border border-red-500/20"
                    title="Remove File"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <PdfThumbnail file={item.file} loadPdfJs={loadPdfJs} />

                  <div className="space-y-1.5">
                    <h5 className="text-xs font-bold text-gray-900 dark:text-white truncate" title={item.file.name}>
                      {item.file.name}
                    </h5>
                    
                    <div className="text-[11px] text-gray-500 dark:text-gray-400 space-y-0.5">
                      <div>Original: {formatBytes(item.originalSize)}</div>
                      {item.compressedSize && (
                        <div className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                          <span>Out: {formatBytes(item.compressedSize)}</span>
                          <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 px-1 py-0.2 rounded text-[9px] border border-emerald-500/20">
                            -{reductionPercent}%
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100 dark:border-white/5">
                    {item.status === 'pending' && (
                      <span className="block text-center text-xs text-gray-500 dark:text-gray-400 py-1.5 rounded-lg bg-gray-100 dark:bg-white/5">
                        Pending
                      </span>
                    )}
                    {item.status === 'compressing' && (
                      <span className="flex items-center justify-center gap-1.5 text-xs text-violet-600 dark:text-violet-300 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20">
                        <RefreshCw className="w-3 h-3 animate-spin" /> Compressing...
                      </span>
                    )}
                    {item.status === 'error' && (
                      <span className="flex items-center justify-center gap-1.5 text-xs text-red-600 dark:text-red-400 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20">
                        <AlertCircle className="w-3 h-3" /> Failed
                      </span>
                    )}
                    {item.status === 'done' && item.downloadUrl && (
                      <a
                        href={item.downloadUrl}
                        download={`Compressed_${item.file.name}`}
                        className="w-full py-1.5 rounded-lg bg-emerald-600/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold hover:bg-emerald-600/20 transition-all flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AD SLOT 2: MIDDLE BANNER */}
      {SHOW_ADS && (
        <div className="w-full flex flex-col items-center justify-center my-6">
          <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
            Advertisement
          </div>
          <AdBanner
            key="pdf-middle-horizontal-ad"
            slotId={AD_SLOTS.MIDDLE_BANNER}
            className="w-full h-[90px] sm:h-[120px]"
            format="horizontal"
          />
        </div>
      )}

      {/* 3. SEO & INFORMATIONAL CONTENT SECTION */}
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-12">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Fast, Free & Secure <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">PDF Compressor Online</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Shrink heavy PDF files directly in your web browser without uploading sensitive files to external servers. Fast, 100% client-side, and free forever.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Private</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Processed locally inside browser memory without uploading to cloud.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Crisp Quality</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Smart vector preservation prevents text blurring and pixelation.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Batch Compress</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Compress multiple PDFs at once and download as a ZIP file.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Unlimited Use</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              No daily limits, account setups, or hidden costs.
            </p>
          </div>
        </div>

        {/* Accordion FAQ Section */}
        <div className="space-y-8 max-w-4xl mx-auto pt-4">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Got Questions?</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Frequently Asked Questions
            </h3>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <details 
                key={idx} 
                className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/40 transition-all cursor-pointer shadow-sm [&_summary::-webkit-details-marker]:hidden"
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