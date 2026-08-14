'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, ArrowUp, ArrowDown, Zap, CheckCircle 
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

interface PdfItem {
  id: string;
  file: File;
  name: string;
  size: number;
}

export default function PdfMergerPage() {
  const [pdfFiles, setPdfFiles] = useState<PdfItem[]>([]);
  const [isMerging, setIsMerging] = useState(false);
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  const [mergedPdfUrl, setMergedPdfUrl] = useState<string | null>(null);

  // Universal Upgrade Modal States
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  // Format File Size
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
      const GUEST_LIMIT = 10;
      const usage = parseInt(localStorage.getItem('ilovefiles_guest_pdf_usage') || '0', 10);
      
      if (usage >= GUEST_LIMIT) {
        setLimitMessage('Free guest limit reached. Please log in to continue.');
        setShowUpgradeModal(true);
        return false;
      }
      localStorage.setItem('ilovefiles_guest_pdf_usage', (usage + count).toString());
      return true;
    }

    // 2. Logged-in User Logic (API Check)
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
      return true; // Fail safe
    }
  };

  // Select PDFs
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selectedFiles = Array.from(e.target.files).filter(
      (f) => f.type === 'application/pdf'
    );

    const newItems: PdfItem[] = selectedFiles.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      name: file.name,
      size: file.size,
    }));

    setPdfFiles((prev) => [...prev, ...newItems]);
    setMergedPdfUrl(null); // Reset previous download if new added
  };

  // Move Item Up
  const moveUp = (index: number) => {
    if (index === 0) return;
    const updated = [...pdfFiles];
    const temp = updated[index - 1];
    updated[index - 1] = updated[index];
    updated[index] = temp;
    setPdfFiles(updated);
  };

  // Move Item Down
  const moveDown = (index: number) => {
    if (index === pdfFiles.length - 1) return;
    const updated = [...pdfFiles];
    const temp = updated[index + 1];
    updated[index + 1] = updated[index];
    updated[index] = temp;
    setPdfFiles(updated);
  };

  // Remove File
  const removeFile = (id: string) => {
    setPdfFiles((prev) => prev.filter((item) => item.id !== id));
  };

  // Clear All
  const clearAll = () => {
    setPdfFiles([]);
    setMergedPdfUrl(null);
  };

  // Dynamic Loader for pdf-lib from CDN
  const loadPdfLib = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).PDFLib) {
        resolve((window as any).PDFLib);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
      script.onload = () => resolve((window as any).PDFLib);
      script.onerror = () => reject(new Error('Failed to load PDF library.'));
      document.body.appendChild(script);
    });
  };

  // Merge Logic using PDFLib
  const processMerge = async () => {
    if (pdfFiles.length < 2) {
      alert('Please select at least 2 PDF files to merge.');
      return;
    }
    if (isMerging || isCheckingLimit) return;

    // 1. Limit Check Step
    setIsCheckingLimit(true);
    const canProceed = await checkAndConsumeLimit(pdfFiles.length);
    if (!canProceed) {
      setIsCheckingLimit(false);
      return;
    }
    setIsCheckingLimit(false);

    // 2. Merge Execution Step
    setIsMerging(true);
    setMergedPdfUrl(null);

    try {
      const { PDFDocument } = await loadPdfLib();
      const mergedPdf = await PDFDocument.create();

      for (const item of pdfFiles) {
        const arrayBuffer = await item.file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page: any) => mergedPdf.addPage(page));
      }

      const pdfBytes = await mergedPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setMergedPdfUrl(url);
    } catch (error) {
      console.error(error);
      alert('Failed to merge PDFs. Please make sure files are valid and not password protected.');
    } finally {
      setIsMerging(false);
    }
  };

  // Download Merged PDF
  const downloadMergedPdf = () => {
    if (!mergedPdfUrl) return;
    const a = document.createElement('a');
    a.href = mergedPdfUrl;
    a.download = `MediaCraft_Merged_Document.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>PDF Merger & Joiner</span>
              <Sparkles className="w-5 h-5 text-red-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Combine multiple PDF documents into a single organized file seamlessly.
            </p>
          </div>
        </div>

        {pdfFiles.length > 0 && (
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
      {pdfFiles.length === 0 ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="glass-card border-2 border-dashed border-red-500/30 hover:border-red-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-red-950/10 group space-y-4"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            multiple 
            accept="application/pdf" 
            className="hidden" 
          />
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto text-red-400 group-hover:scale-110 transition-transform">
            <FileText className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select or Drag & Drop PDF Files</h3>
            <p className="text-xs text-gray-400">Select 2 or more PDF documents to join together</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>Fast client-side PDF processing</span>
          </div>
        </div>
      ) : (
        /* FILE LIST & CONTROLS */
        <div className="space-y-6">
          
          <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-red-400" />
                <span>Selected Documents ({pdfFiles.length})</span>
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                Use arrow buttons to adjust the order before merging.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 rounded-xl glass-card hover:bg-white/10 text-xs font-semibold text-gray-300 transition-all border border-white/10 flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                <span>Add More PDFs</span>
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileSelect} 
                multiple 
                accept="application/pdf" 
                className="hidden" 
              />

              <button
                onClick={processMerge}
                disabled={isMerging || isCheckingLimit || pdfFiles.length < 2}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-red-600/20"
              >
                <RefreshCw className={`w-4 h-4 ${(isMerging || isCheckingLimit) ? 'animate-spin' : ''}`} />
                <span>{(isMerging || isCheckingLimit) ? 'Processing...' : 'Merge PDFs Now'}</span>
              </button>
            </div>
          </div>

          {/* MERGED DOWNLOAD SUCCESS CARD */}
          {mergedPdfUrl && (
            <div className="glass-card p-6 border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">PDF Merged Successfully!</h4>
                  <p className="text-xs text-emerald-300">Your combined PDF file is ready to download.</p>
                </div>
              </div>

              <button
                onClick={downloadMergedPdf}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download Merged PDF</span>
              </button>
            </div>
          )}

          {/* LIST OF FILES TO MERGE */}
          <div className="space-y-3">
            {pdfFiles.map((item, index) => (
              <div 
                key={item.id} 
                className="glass-card p-4 flex items-center justify-between gap-4 hover:border-white/20 transition-all"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <span className="w-7 h-7 rounded-lg bg-white/10 text-xs font-bold text-gray-300 flex items-center justify-center flex-shrink-0">
                    {index + 1}
                  </span>
                  <div className="overflow-hidden">
                    <h4 className="text-sm font-semibold text-white truncate max-w-[250px] sm:max-w-[400px]">
                      {item.name}
                    </h4>
                    <span className="text-xs text-gray-400">{formatSize(item.size)}</span>
                  </div>
                </div>

                {/* CONTROLS: MOVE & REMOVE */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => moveUp(index)}
                    disabled={index === 0}
                    className="p-2 rounded-lg glass-card hover:bg-white/10 text-gray-300 disabled:opacity-30 transition-all"
                    title="Move Up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => moveDown(index)}
                    disabled={index === pdfFiles.length - 1}
                    className="p-2 rounded-lg glass-card hover:bg-white/10 text-gray-300 disabled:opacity-30 transition-all"
                    title="Move Down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => removeFile(item.id)}
                    className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all border border-red-500/20"
                    title="Remove PDF"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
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