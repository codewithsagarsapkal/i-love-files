'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, Zap,
  FileArchive, Layers, AlertCircle, Sliders, Shield, HelpCircle, Plus
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

interface CompressedPdfItem {
  id: string;
  file: File;
  originalSize: number;
  compressedSize?: number;
  compressedBlob?: Blob;
  downloadUrl?: string;
  status: 'pending' | 'compressing' | 'done' | 'error';
}

// Dedicated Front Page PDF Preview Thumbnail Component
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
    <div className="relative w-full h-44 bg-slate-900/60 rounded-xl flex items-center justify-center overflow-hidden border border-white/10 group-hover:border-teal-500/30 transition-all">
      {loading ? (
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <RefreshCw className="w-4 h-4 animate-spin text-teal-400" />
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
  const [compressionLevel, setCompressionLevel] = useState<'recommended' | 'extreme' | 'low'>('recommended');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  const [isZipDownloading, setIsZipDownloading] = useState(false);

  // Universal Upgrade Modal States
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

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

  // Limit Check Logic
  // Guest Auto-Reset + Limit Check Logic
  const checkAndConsumeLimit = async (count: number = 1): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      const GUEST_LIMIT = 5;
      const today = new Date().toISOString().split('T')[0];
      
      const storedDate = localStorage.getItem('ilovefiles_guest_pdf_date');
      let usage = parseInt(localStorage.getItem('ilovefiles_guest_pdf_usage') || '0', 10);

      // Agar date badal gayi hai toh usage 0 reset karo
      if (storedDate !== today) {
        usage = 0;
        localStorage.setItem('ilovefiles_guest_pdf_date', today);
      }
      
      if (usage >= GUEST_LIMIT) {
        setLimitMessage('Free guest daily limit reached (5/5). Please log in for up to 20 free daily uses.');
        setShowUpgradeModal(true);
        return false;
      }

      localStorage.setItem('ilovefiles_guest_pdf_usage', (usage + 1).toString());
      return true;
    }

    try {
      const response = await fetch('/api/check-limit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, type: 'pdf', count }),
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

  // Format Helper
  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  // Select Files
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

  // FIXED REAL PDF COMPRESSION ENGINE
  const compressSinglePdf = async (item: CompressedPdfItem): Promise<{ blob: Blob; downloadUrl: string }> => {
    const arrayBuffer = await item.file.arrayBuffer();
    const pdfjsLib = await loadPdfJs();
    const { PDFDocument } = await loadPdfLib();

    // Preset configurations for canvas scale and image compression quality
    let scale = 1.0;
    let quality = 0.50;

    if (compressionLevel === 'extreme') {
      scale = 0.75;
      quality = 0.30;
    } else if (compressionLevel === 'recommended') {
      scale = 0.95;
      quality = 0.50;
    } else if (compressionLevel === 'low') {
      scale = 1.2;
      quality = 0.70;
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
          // Fill background white (prevents transparent PDFs from turning black)
          context.fillStyle = '#FFFFFF';
          context.fillRect(0, 0, canvas.width, canvas.height);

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

      // Fallback check: if rasterized result is larger than original, return structural stream compression
      if (compressedBytes.byteLength >= item.originalSize && compressionLevel !== 'extreme') {
        const origPdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
        const rawBytes = await origPdf.save({ useObjectStreams: true });
        if (rawBytes.byteLength < compressedBytes.byteLength) {
          const blob = new Blob([rawBytes], { type: 'application/pdf' });
          return { blob, downloadUrl: URL.createObjectURL(blob) };
        }
      }

      const blob = new Blob([compressedBytes], { type: 'application/pdf' });
      return { blob, downloadUrl: URL.createObjectURL(blob) };

    } catch (err) {
      console.error('Rasterization engine failed, running structural fallback compression:', err);
      const origPdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const rawBytes = await origPdf.save({ useObjectStreams: true });
      const blob = new Blob([rawBytes], { type: 'application/pdf' });
      return { blob, downloadUrl: URL.createObjectURL(blob) };
    }
  };

  // Start Batch Compression
  const startCompression = async () => {
    if (pdfFiles.length === 0 || isProcessing) return;

    const pendingFiles = pdfFiles.filter(f => f.status !== 'done');
    if (pendingFiles.length === 0) return;

    setIsCheckingLimit(true);
    const canProceed = await checkAndConsumeLimit(pendingFiles.length);
    if (!canProceed) {
      setIsCheckingLimit(false);
      return;
    }
    setIsCheckingLimit(false);
    setIsProcessing(true);

    const updatedFiles = [...pdfFiles];

    for (let i = 0; i < updatedFiles.length; i++) {
      const item = updatedFiles[i];
      if (item.status === 'done') continue;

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
  const hasPending = pdfFiles.some((f) => f.status === 'pending' || f.status === 'error');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 relative">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileSelect} 
        multiple
        accept="application/pdf" 
        className="hidden" 
      />

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>PDF Compressor Online Free</span>
              <Sparkles className="w-5 h-5 text-teal-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Reduce PDF file size online to 100kb, 200kb, 300kb, or 500kb instantly without loss of quality.
            </p>
          </div>
        </div>

        {pdfFiles.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* CONDITIONAL DROPZONE & GRID PREVIEW SECTION */}
      {pdfFiles.length === 0 ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="glass-card border-2 border-dashed border-teal-500/30 hover:border-teal-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-teal-950/10 group space-y-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mx-auto text-teal-400 group-hover:scale-110 transition-transform">
            <Upload className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select or Drag & Drop PDF Files</h3>
            <p className="text-xs text-gray-400">Reduce PDF file size online free to 100kb, 200kb, or 500kb effortlessly</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>100% Secure & Ultra-Fast client-side PDF compressor free</span>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* CONTROL BAR */}
          <div className="glass-card p-4 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Sliders className="w-4 h-4 text-teal-400" />
                <span>Compression Preset:</span>
              </div>

              <div className="grid grid-cols-3 gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setCompressionLevel('recommended')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    compressionLevel === 'recommended'
                      ? 'bg-teal-600 text-white border-teal-500'
                      : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
                  }`}
                >
                  Recommended
                </button>
                <button
                  type="button"
                  onClick={() => setCompressionLevel('extreme')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    compressionLevel === 'extreme'
                      ? 'bg-teal-600 text-white border-teal-500'
                      : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
                  }`}
                >
                  Extreme (100-200KB)
                </button>
                <button
                  type="button"
                  onClick={() => setCompressionLevel('low')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    compressionLevel === 'low'
                      ? 'bg-teal-600 text-white border-teal-500'
                      : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
                  }`}
                >
                  Low Compression
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{pdfFiles.length} File(s) Selected</h4>
                  <p className="text-xs text-gray-400">
                    {pdfFiles.filter(f => f.status === 'done').length} compressed successfully
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add More</span>
                </button>

                {hasPending && (
                  <button
                    onClick={startCompression}
                    disabled={isProcessing || isCheckingLimit}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-teal-600/20 flex-1 sm:flex-none"
                  >
                    <RefreshCw className={`w-4 h-4 ${(isProcessing || isCheckingLimit) ? 'animate-spin' : ''}`} />
                    <span>{(isProcessing || isCheckingLimit) ? 'Compressing...' : 'Compress PDFs Now'}</span>
                  </button>
                )}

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

          {/* HORIZONTAL GRID PREVIEW - 1 ROW HAS 4 CARDS (lg:grid-cols-4) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {pdfFiles.map((item) => {
              const reductionPercent = item.compressedSize 
                ? Math.max(0, Math.round(((item.originalSize - item.compressedSize) / item.originalSize) * 100))
                : 0;

              return (
                <div 
                  key={item.id}
                  className="glass-card p-3 rounded-2xl border border-white/10 flex flex-col justify-between gap-3 group hover:border-teal-500/40 transition-all relative"
                >
                  {/* REMOVE BUTTON */}
                  <button
                    onClick={() => removeFile(item.id)}
                    className="absolute top-4 right-4 z-10 p-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-300 transition-all border border-red-500/30"
                    title="Remove File"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  {/* PDF FRONT PAGE PREVIEW */}
                  <PdfThumbnail file={item.file} loadPdfJs={loadPdfJs} />

                  {/* FILE INFO */}
                  <div className="space-y-1.5">
                    <h5 className="text-xs font-bold text-white truncate" title={item.file.name}>
                      {item.file.name}
                    </h5>
                    
                    <div className="text-[11px] text-gray-400 space-y-0.5">
                      <div>Size: {formatBytes(item.originalSize)}</div>
                      {item.compressedSize && (
                        <div className="text-emerald-400 font-semibold flex items-center gap-1">
                          <span>Out: {formatBytes(item.compressedSize)}</span>
                          <span className="bg-emerald-500/10 text-emerald-300 px-1 py-0.2 rounded text-[9px] border border-emerald-500/20">
                            -{reductionPercent}%
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ACTION / STATUS BADGE */}
                  <div className="pt-2 border-t border-white/10">
                    {item.status === 'pending' && (
                      <span className="block text-center text-xs text-gray-400 py-1.5 rounded-lg bg-white/5">
                        Pending
                      </span>
                    )}
                    {item.status === 'compressing' && (
                      <span className="flex items-center justify-center gap-1.5 text-xs text-teal-300 py-1.5 rounded-lg bg-teal-500/10 border border-teal-500/20">
                        <RefreshCw className="w-3 h-3 animate-spin" /> Compressing...
                      </span>
                    )}
                    {item.status === 'error' && (
                      <span className="flex items-center justify-center gap-1.5 text-xs text-red-400 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20">
                        <AlertCircle className="w-3 h-3" /> Failed
                      </span>
                    )}
                    {item.status === 'done' && item.downloadUrl && (
                      <a
                        href={item.downloadUrl}
                        download={`Compressed_${item.file.name}`}
                        className="w-full py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold hover:bg-emerald-600/30 transition-all flex items-center justify-center gap-1.5"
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

      {/* Upgrade Modal */}
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        message={limitMessage} 
      />

      {/* GAP OF MT-48 & SEO CONTENT SECTION */}
      <div className="mt-48 pt-16 border-t border-white/10 space-y-12">
        
        {/* SEO HERO SECTION */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Fast, Free & Secure <span className="text-teal-400">PDF Compressor Online</span>
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            Need to shrink heavy document files for job applications, portals, or official submissions? Our **pdf compressor online free** tool allows you to compress **pdf compressor to 200kb**, **pdf compressor to 100kb**, **pdf compressor to 500kb**, **pdf compressor to 300kb**, and **pdf compressor to 1mb** within seconds directly in your web browser.
          </p>
        </div>

        {/* TARGET SIZE PRESETS LIST */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            Target Size Compression Options
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <h4 className="text-sm font-bold text-teal-400">100 KB PDF Compressor</h4>
              <p className="text-xs text-gray-400">
                Use our **100 kb pdf compressor** mode for official online forms that strictly require a **pdf compressor to 100kb**.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <h4 className="text-sm font-bold text-teal-400">200 KB PDF Compressor</h4>
              <p className="text-xs text-gray-400">
                Easily resize documents with our **200 kb pdf compressor** engine to meet **pdf compressor to 200kb** portal limits.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <h4 className="text-sm font-bold text-teal-400">500 KB & 300 KB Compressor</h4>
              <p className="text-xs text-gray-400">
                Perfect for multi-page documents requiring **pdf compressor to 300kb** or **pdf compressor to 500kb** quality preservation.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <h4 className="text-sm font-bold text-teal-400">1 MB PDF Compressor</h4>
              <p className="text-xs text-gray-400">
                Instantly downscale **big pdf compressor** files up to 50MB down to a lightweight **pdf compressor to 1mb** document.
              </p>
            </div>
          </div>
        </div>

        {/* COMPARISON & FEATURES */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            Why Choose Our PDF File Compressor over 11zon, Adobe & Pi7?
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <Shield className="w-6 h-6 text-teal-400" />
              <h4 className="text-base font-bold text-white">100% Client-Side Privacy</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Unlike **adobe pdf compressor**, **adobe acrobat online pdf compressor**, or **i love pdf compressor** tools that upload files to external servers, our **pdf file compressor free** processes all data locally inside your browser.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <Zap className="w-6 h-6 text-yellow-400" />
              <h4 className="text-base font-bold text-white">Extreme PDF Compressor Engine</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Our **pdf extreme compressor** technology intelligently downsizes embedded images and scanned pages without degrading text legibility or formatting.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <Layers className="w-6 h-6 text-purple-400" />
              <h4 className="text-base font-bold text-white">Multi-Format & Image Support</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Seamlessly handle scanned documents, **jpg to pdf compressor** outputs, and **pdf to jpg compressor** files using our versatile **pdf size compressor** tool.
              </p>
            </div>
          </div>
        </div>

        {/* FAQS */}
        <div className="glass-card p-8 rounded-2xl border border-white/10 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-teal-400" />
            <span>Frequently Asked Questions (FAQs)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-300">
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How do I compress a PDF file size free online?</h4>
              <p className="text-gray-400 leading-relaxed">
                Simply drag and drop your files into our **pdf compressor free** dropzone, pick your desired preset, click **Compress PDFs Now**, and download your reduced file instantly.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Can I compress PDF to 200kb or 100kb specifically?</h4>
              <p className="text-gray-400 leading-relaxed">
                Yes! Select the **Extreme (100-200KB)** preset mode to activate our **pdf compressor to 200kb** and **pdf compressor to 100kb** engine for portal application requirements.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How does this compare to 11zon pdf compressor and pi7 pdf compressor?</h4>
              <p className="text-gray-400 leading-relaxed">
                While **pdf compressor 11zon**, **11zon pdf compressor**, and **pi7 pdf compressor** upload files online, our **pdf file size compressor** works offline in your client browser for total data confidentiality and instant speed.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Is there a limit on how many PDF files I can compress?</h4>
              <p className="text-gray-400 leading-relaxed">
                Our **pdf compressor online** supports batch processing so you can shrink multiple files at once and download them conveniently as a single compressed ZIP file.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}