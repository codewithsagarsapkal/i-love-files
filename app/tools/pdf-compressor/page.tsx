'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, Zap, CheckCircle,
  FileArchive, Layers, AlertCircle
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

export default function PdfCompressorPage() {
  const [pdfFiles, setPdfFiles] = useState<CompressedPdfItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  const [isZipDownloading, setIsZipDownloading] = useState(false);

  // Universal Upgrade Modal States
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  // Dynamic CDN Loader for pdf-lib (for optimizing/compressing PDFs)
  const loadPdfLib = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).PDFLib) {
        resolve((window as any).PDFLib);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
      script.onload = () => resolve((window as any).PDFLib);
      script.onerror = () => reject(new Error('Failed to load PDF-lib library.'));
      document.body.appendChild(script);
    });
  };

  // Dynamic CDN Loader for JSZip (for bundling multiple PDFs into a zip)
  const loadJsZip = (): Promise<any> => {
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

  // Limit Check Logic
  const checkAndConsumeLimit = async (count: number = 1): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();

    // 1. Guest User Logic
    if (!user) {
      const GUEST_LIMIT = 5;
      const usage = parseInt(localStorage.getItem('ilovefiles_guest_compress_usage') || '0', 10);
      
      if (usage >= GUEST_LIMIT) {
        setLimitMessage('Free guest compression limit reached. Please log in to continue.');
        setShowUpgradeModal(true);
        return false;
      }
      localStorage.setItem('ilovefiles_guest_compress_usage', (usage + count).toString());
      return true;
    }

    // 2. Logged-in User Logic (API Check)
    try {
      const response = await fetch('/api/check-limit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, type: 'pdf_compress', count }),
      });
      const data = await response.json();
      
      if (!data.allowed) {
        setLimitMessage(data.message || 'Daily compression limit reached. Please upgrade.');
        setShowUpgradeModal(true);
        return false;
      }
      return true;
    } catch (e) {
      console.error('Limit check failed', e);
      return true; // Fail safe
    }
  };

  // Format File Size helper
  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  // Handle File Selection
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

  // Process / Compress All PDFs
  const startCompression = async () => {
    if (pdfFiles.length === 0 || isProcessing) return;

    const pendingFiles = pdfFiles.filter(f => f.status !== 'done');
    if (pendingFiles.length === 0) return;

    // 1. Limit Check Step
    setIsCheckingLimit(true);
    const canProceed = await checkAndConsumeLimit(pendingFiles.length);
    if (!canProceed) {
      setIsCheckingLimit(false);
      return;
    }
    setIsCheckingLimit(false);
    setIsProcessing(true);

    try {
      const { PDFDocument } = await loadPdfLib();
      const updatedFiles = [...pdfFiles];

      for (let i = 0; i < updatedFiles.length; i++) {
        const item = updatedFiles[i];
        if (item.status === 'done') continue;

        try {
          updatedFiles[i] = { ...item, status: 'compressing' };
          setPdfFiles([...updatedFiles]);

          const arrayBuffer = await item.file.arrayBuffer();
          const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
          
          const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
          const compressedBlob = new Blob([pdfBytes], { type: 'application/pdf' });
          const downloadUrl = URL.createObjectURL(compressedBlob);

          updatedFiles[i] = {
            ...item,
            compressedSize: compressedBlob.size,
            compressedBlob,
            downloadUrl,
            status: 'done',
          };
        } catch (err) {
          console.error(`Error compressing ${item.file.name}:`, err);
          updatedFiles[i] = { ...item, status: 'error' };
        }
        setPdfFiles([...updatedFiles]);
      }
    } catch (error) {
      console.error('Compression batch failed:', error);
      alert('An error occurred during PDF compression.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Remove Single File
  const removeFile = (id: string) => {
    setPdfFiles((prev) => prev.filter((f) => f.id !== id));
  };

  // Clear All
  const clearAll = () => {
    setPdfFiles([]);
  };

  // Download All as Zip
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 relative">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>Batch PDF Compressor</span>
              <Sparkles className="w-5 h-5 text-teal-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Compress multiple PDF documents simultaneously. Download individually or as a ZIP.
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

      {/* DROPZONE */}
      <div 
        onClick={() => fileInputRef.current?.click()}
        className="glass-card border-2 border-dashed border-teal-500/30 hover:border-teal-500/60 p-10 text-center rounded-2xl cursor-pointer transition-all hover:bg-teal-950/10 group space-y-3"
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileSelect} 
          accept="application/pdf" 
          multiple
          className="hidden" 
        />
        <div className="w-14 h-14 rounded-2xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mx-auto text-teal-400 group-hover:scale-110 transition-transform">
          <Upload className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-white">Click to upload or drag & drop multiple PDFs</h3>
          <p className="text-xs text-gray-400">Optimize and shrink PDF sizes instantly on your browser</p>
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
          <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
          <span>Fast & secure client-side processing</span>
        </div>
      </div>

      {/* FILE LIST & ACTIONS */}
      {pdfFiles.length > 0 && (
        <div className="space-y-6">
          
          {/* ACTION BAR */}
          <div className="glass-card p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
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
              {hasPending && (
                <button
                  onClick={startCompression}
                  disabled={isProcessing || isCheckingLimit}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-teal-600/20 flex-1 sm:flex-none"
                >
                  <RefreshCw className={`w-4 h-4 ${(isProcessing || isCheckingLimit) ? 'animate-spin' : ''}`} />
                  <span>{(isProcessing || isCheckingLimit) ? 'Compressing...' : 'Compress All PDFs'}</span>
                </button>
              )}

              {allDone && (
                <button
                  onClick={downloadAllAsZip}
                  disabled={isZipDownloading}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 flex-1 sm:flex-none"
                >
                  <FileArchive className={`w-4 h-4 ${isZipDownloading ? 'animate-bounce' : ''}`} />
                  <span>{isZipDownloading ? 'Generating ZIP...' : 'Download All as ZIP'}</span>
                </button>
              )}
            </div>
          </div>

          {/* FILES LIST CONTAINER */}
          <div className="space-y-3">
            {pdfFiles.map((item) => {
              const reductionPercent = item.compressedSize 
                ? Math.max(0, Math.round(((item.originalSize - item.compressedSize) / item.originalSize) * 100))
                : 0;

              return (
                <div 
                  key={item.id}
                  className="glass-card p-4 rounded-xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-teal-500/30"
                >
                  <div className="flex items-center gap-3.5 truncate">
                    <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-teal-400 shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="truncate">
                      <h5 className="text-sm font-bold text-white truncate">{item.file.name}</h5>
                      <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                        <span>Original: {formatBytes(item.originalSize)}</span>
                        {item.compressedSize && (
                          <>
                            <span>•</span>
                            <span className="text-emerald-400 font-semibold">Compressed: {formatBytes(item.compressedSize)}</span>
                            <span className="bg-emerald-500/10 text-emerald-300 px-1.5 py-0.2 rounded text-[10px] border border-emerald-500/20">
                              -{reductionPercent}%
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    {/* STATUS BADGES */}
                    {item.status === 'pending' && (
                      <span className="text-xs text-gray-400 px-3 py-1 rounded-lg bg-white/5">Pending</span>
                    )}
                    {item.status === 'compressing' && (
                      <span className="text-xs text-teal-300 px-3 py-1 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center gap-1.5">
                        <RefreshCw className="w-3 h-3 animate-spin" /> Compressing...
                      </span>
                    )}
                    {item.status === 'error' && (
                      <span className="text-xs text-red-400 px-3 py-1 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center gap-1.5">
                        <AlertCircle className="w-3 h-3" /> Failed
                      </span>
                    )}
                    {item.status === 'done' && item.downloadUrl && (
                      <a
                        href={item.downloadUrl}
                        download={`Compressed_${item.file.name}`}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold hover:bg-emerald-600/30 transition-all flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </a>
                    )}

                    <button
                      onClick={() => removeFile(item.id)}
                      className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all border border-red-500/20"
                      title="Remove File"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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

    </div>
  );
}