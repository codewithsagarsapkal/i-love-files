'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, Archive, 
  ArrowLeft, Sparkles, FileText, Zap, Scissors, CheckCircle, Layers 
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

export default function PdfSplitterPage() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [splitMode, setSplitMode] = useState<'range' | 'all'>('range');
  const [pageRange, setPageRange] = useState<string>('1');
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedPdfUrl, setExtractedPdfUrl] = useState<string | null>(null);
  
  // Upgrade Modal States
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

  // Dynamic Loader for pdf-lib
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

  // Dynamic Loader for JSZip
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

  // Handle PDF Upload & Count Pages
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];

    if (file.type !== 'application/pdf') {
      alert('Please upload a valid PDF file.');
      return;
    }

    try {
      const { PDFDocument } = await loadPdfLib();
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(arrayBuffer);
      const pagesCount = pdf.getPageCount();

      setPdfFile(file);
      setTotalPages(pagesCount);
      setPageRange(`1-${Math.min(pagesCount, 3)}`);
      setExtractedPdfUrl(null);
    } catch (error) {
      alert('Could not parse this PDF file. It might be password protected.');
    }
  };

  // Helper to parse page range (e.g. "1-3, 5, 8-10")
  const parsePageRange = (rangeStr: string, maxPages: number): number[] => {
    const pages = new Set<number>();
    const parts = rangeStr.split(',');

    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.includes('-')) {
        const [startStr, endStr] = trimmed.split('-');
        const start = parseInt(startStr, 10);
        const end = parseInt(endStr, 10);
        if (!isNaN(start) && !isNaN(end)) {
          for (let i = Math.max(1, start); i <= Math.min(maxPages, end); i++) {
            pages.add(i - 1);
          }
        }
      } else {
        const page = parseInt(trimmed, 10);
        if (!isNaN(page) && page >= 1 && page <= maxPages) {
          pages.add(page - 1);
        }
      }
    }
    return Array.from(pages).sort((a, b) => a - b);
  };

  // UPDATED: Standard Limit Check Logic
  const checkAndConsumeLimit = async (): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();

    // 1. Guest User Logic
    if (!user) {
      const GUEST_PDF_LIMIT = 5;
      const usage = parseInt(localStorage.getItem('ilovefiles_guest_pdf_usage') || '0', 10);
      
      if (usage >= GUEST_PDF_LIMIT) {
        setLimitMessage('Free guest limit reached (5/5). Please log in to continue.');
        setShowUpgradeModal(true);
        return false;
      }
      localStorage.setItem('ilovefiles_guest_pdf_usage', (usage + 1).toString());
      return true;
    }

    // 2. Logged-in User Logic (API Check)
    try {
      const response = await fetch('/api/check-limit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, type: 'pdf' }),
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

  // Process Extract Pages Range
  const processExtractRange = async () => {
    if (!pdfFile || isProcessing) return;

    const pageIndices = parsePageRange(pageRange, totalPages);
    if (pageIndices.length === 0) {
      alert('Please enter a valid page range (e.g., 1-3, 5).');
      return;
    }

    setIsProcessing(true);
    setExtractedPdfUrl(null);

    const canProceed = await checkAndConsumeLimit();
    if (!canProceed) {
      setIsProcessing(false);
      return;
    }

    try {
      const { PDFDocument } = await loadPdfLib();
      const arrayBuffer = await pdfFile.arrayBuffer();
      const sourcePdf = await PDFDocument.load(arrayBuffer);

      const newPdf = await PDFDocument.create();
      const copiedPages = await newPdf.copyPages(sourcePdf, pageIndices);
      copiedPages.forEach((page: any) => newPdf.addPage(page));

      const pdfBytes = await newPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setExtractedPdfUrl(url);
    } catch (error) {
      alert('Failed to extract pages. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Process Split All Pages into ZIP
  const processSplitAll = async () => {
    if (!pdfFile || isProcessing) return;

    setIsProcessing(true);

    const canProceed = await checkAndConsumeLimit();
    if (!canProceed) {
      setIsProcessing(false);
      return;
    }

    try {
      const { PDFDocument } = await loadPdfLib();
      const JSZip = await loadJSZip();
      
      const arrayBuffer = await pdfFile.arrayBuffer();
      const sourcePdf = await PDFDocument.load(arrayBuffer);
      const zip = new JSZip();

      for (let i = 0; i < totalPages; i++) {
        const singlePdf = await PDFDocument.create();
        const [copiedPage] = await singlePdf.copyPages(sourcePdf, [i]);
        singlePdf.addPage(copiedPage);

        const pdfBytes = await singlePdf.save();
        const baseName = pdfFile.name.replace(/\.[^/.]+$/, "");
        zip.file(`${baseName}_Page_${i + 1}.pdf`, pdfBytes);
      }

      const zipContent = await zip.generateAsync({ type: 'blob' });
      const zipUrl = URL.createObjectURL(zipContent);

      const a = document.createElement('a');
      a.href = zipUrl;
      a.download = `${pdfFile.name.replace(/\.[^/.]+$/, "")}_All_Pages.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(zipUrl);
    } catch (error) {
      alert('Failed to split all pages to ZIP.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Clear State
  const clearAll = () => {
    setPdfFile(null);
    setTotalPages(0);
    setExtractedPdfUrl(null);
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
              <span>PDF Splitter & Extractor</span>
              <Scissors className="w-5 h-5 text-pink-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Extract specific pages or split entire PDF documents into single files.
            </p>
          </div>
        </div>

        {pdfFile && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Remove PDF</span>
          </button>
        )}
      </div>

      {/* DROPZONE */}
      {!pdfFile ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="glass-card border-2 border-dashed border-pink-500/30 hover:border-pink-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-pink-950/10 group space-y-4"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept="application/pdf" 
            className="hidden" 
          />
          <div className="w-16 h-16 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center mx-auto text-pink-400 group-hover:scale-110 transition-transform">
            <Scissors className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select or Drag & Drop PDF File</h3>
            <p className="text-xs text-gray-400">Choose a PDF document to extract or split pages</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>Fast client-side PDF processing</span>
          </div>
        </div>
      ) : (
        /* FILE INFO & SPLIT CONTROLS */
        <div className="space-y-6">
          
          {/* FILE DETAILS BAR */}
          <div className="glass-card p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border border-pink-500/20">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-pink-500/10 text-pink-400 flex items-center justify-center border border-pink-500/20">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white truncate max-w-[250px] sm:max-w-[400px]">
                  {pdfFile.name}
                </h3>
                <div className="flex items-center gap-3 text-xs text-gray-400 mt-0.5">
                  <span>Size: {formatSize(pdfFile.size)}</span>
                  <span>•</span>
                  <span className="text-pink-300 font-bold">{totalPages} Pages Total</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 rounded-xl glass-card hover:bg-white/10 text-xs font-semibold text-gray-300 transition-all border border-white/10"
            >
              Change PDF
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileSelect} 
              accept="application/pdf" 
              className="hidden" 
            />
          </div>

          {/* SPLIT OPTIONS CARD */}
          <div className="glass-card p-6 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">
                Select Splitting Method
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => setSplitMode('range')}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    splitMode === 'range'
                      ? 'bg-pink-600/20 border-pink-500 text-white shadow-lg shadow-pink-600/10'
                      : 'glass-card border-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  <div className="font-bold text-sm flex items-center gap-2">
                    <Scissors className="w-4 h-4 text-pink-400" />
                    <span>Extract Specific Pages</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Select specific page numbers or ranges (e.g. 1-3, 5) to save as a new PDF.
                  </p>
                </button>

                <button
                  onClick={() => setSplitMode('all')}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    splitMode === 'all'
                      ? 'bg-pink-600/20 border-pink-500 text-white shadow-lg shadow-pink-600/10'
                      : 'glass-card border-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  <div className="font-bold text-sm flex items-center gap-2">
                    <Archive className="w-4 h-4 text-pink-400" />
                    <span>Split All Pages to ZIP</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Separates every page into its own individual PDF and packages them into a ZIP.
                  </p>
                </button>
              </div>
            </div>

            {/* RANGE MODE CONTROLS */}
            {splitMode === 'range' ? (
              <div className="space-y-4 pt-4 border-t border-white/10">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-300">
                    Page Numbers / Ranges (Max: {totalPages})
                  </label>
                  <input 
                    type="text"
                    value={pageRange}
                    onChange={(e) => setPageRange(e.target.value)}
                    placeholder="e.g. 1-3, 5, 8-10"
                    className="w-full px-4 py-3 rounded-xl glass-input text-sm font-semibold text-white placeholder-gray-500"
                  />
                  <p className="text-[11px] text-gray-400">
                    Example: Use <code className="text-pink-300">1-3, 5</code> to extract pages 1, 2, 3, and 5.
                  </p>
                </div>

                <button
                  onClick={processExtractRange}
                  disabled={isProcessing}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-pink-600/20"
                >
                  <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>{isProcessing ? 'Extracting Pages...' : 'Extract Pages'}</span>
                </button>
              </div>
            ) : (
              /* SPLIT ALL MODE CONTROLS */
              <div className="pt-4 border-t border-white/10 space-y-4">
                <p className="text-xs text-gray-300">
                  This will divide all <strong className="text-white">{totalPages} pages</strong> into individual PDF files and download a single ZIP file.
                </p>

                <button
                  onClick={processSplitAll}
                  disabled={isProcessing}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-pink-600/20"
                >
                  <Archive className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>{isProcessing ? 'Splitting Pages...' : 'Split & Download ZIP'}</span>
                </button>
              </div>
            )}
          </div>

          {/* EXTRACT SUCCESS CARD */}
          {extractedPdfUrl && (
            <div className="glass-card p-6 border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Pages Extracted Successfully!</h4>
                  <p className="text-xs text-emerald-300">Your new split PDF is ready for download.</p>
                </div>
              </div>

              <a
                href={extractedPdfUrl}
                download={`extracted_${pageRange.replace(/\s+/g, '')}_${pdfFile.name}`}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download Extracted PDF</span>
              </a>
            </div>
          )}

        </div>
      )}

      {/* UPGRADE & LOGIN MODAL INTEGRATION */}
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        message={limitMessage} 
      />

    </div>
  );
}