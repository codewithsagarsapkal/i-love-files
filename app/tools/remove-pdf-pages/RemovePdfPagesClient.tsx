'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, Zap, CheckCircle,
  RotateCcw, AlertTriangle, FileX, Shield, Layers, HelpCircle, Plus
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

interface PdfPageItem {
  id: string;
  originalIndex: number;
  pageNumber: number;
  previewUrl: string;
  isRemoved: boolean;
}

export default function RemovePdfPagesClient() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PdfPageItem[]>([]);
  const [removeRangeInput, setRemoveRangeInput] = useState<string>('');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState<string>('');

  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const loadPdfLib = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).PDFLib) return resolve((window as any).PDFLib);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
      script.onload = () => resolve((window as any).PDFLib);
      script.onerror = () => reject(new Error('Failed to load PDF library.'));
      document.body.appendChild(script);
    });
  };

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

  // CHECK AND CONSUME LIMIT LOGIC WITH AUTO-RESET
  const checkAndConsumeLimit = async (count: number = 1): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();

    // 1. GUEST USER (WITHOUT LOGIN)
    if (!user) {
      const GUEST_LIMIT = 5;
      const today = new Date().toISOString().split('T')[0];
      const storedDate = localStorage.getItem('ilovefiles_guest_pdf_date');
      let usage = parseInt(localStorage.getItem('ilovefiles_guest_pdf_usage') || '0', 10);

      // Auto-Reset Guest Limit on New Day
      if (storedDate !== today) {
        usage = 0;
        localStorage.setItem('ilovefiles_guest_pdf_date', today);
        localStorage.setItem('ilovefiles_guest_pdf_usage', '0');
      }

      if (usage >= GUEST_LIMIT) {
        setLimitMessage('Free guest limit reached (5/5). Please log in to continue.');
        setShowUpgradeModal(true);
        return false;
      }

      localStorage.setItem('ilovefiles_guest_pdf_usage', (usage + 1).toString());
      return true;
    }

    // 2. LOGGED-IN USER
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

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile || selectedFile.type !== 'application/pdf') {
      alert('Please upload a valid PDF file.');
      return;
    }

    setFile(selectedFile);
    setDownloadUrl(null);
    setIsProcessing(true);
    setLoadingText('Generating page previews...');

    try {
      const pdfjsLib = await loadPdfJs();
      const arrayBuffer = await selectedFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const totalPages = pdf.numPages;

      const pageItems: PdfPageItem[] = [];

      for (let i = 1; i <= totalPages; i++) {
        setLoadingText(`Rendering page ${i} of ${totalPages}...`);
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 0.35 });
        
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (context) {
          await page.render({ canvasContext: context, viewport }).promise;
          pageItems.push({
            id: Math.random().toString(36).substring(2, 9),
            originalIndex: i - 1,
            pageNumber: i,
            previewUrl: canvas.toDataURL('image/jpeg', 0.8),
            isRemoved: false,
          });
        }
      }

      setPages(pageItems);
      setRemoveRangeInput('');
    } catch (error) {
      console.error('Error loading PDF:', error);
      alert('Failed to read PDF pages.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  const togglePageRemoval = (id: string) => {
    setPages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isRemoved: !p.isRemoved } : p))
    );
  };

  const resetAllPages = () => {
    setPages((prev) => prev.map((p) => ({ ...p, isRemoved: false })));
    setRemoveRangeInput('');
  };

  const applyRemoveRange = (val: string) => {
    setRemoveRangeInput(val);
    if (!val.trim()) {
      setPages((prev) => prev.map((p) => ({ ...p, isRemoved: false })));
      return;
    }

    const removeIndexes = new Set<number>();
    const parts = val.split(',');

    for (let part of parts) {
      part = part.trim();
      if (part.includes('-')) {
        const [startStr, endStr] = part.split('-');
        const start = parseInt(startStr, 10);
        const end = parseInt(endStr, 10);
        if (!isNaN(start) && !isNaN(end)) {
          const low = Math.max(1, Math.min(start, end));
          const high = Math.min(pages.length, Math.max(start, end));
          for (let i = low; i <= high; i++) {
            removeIndexes.add(i);
          }
        }
      } else {
        const num = parseInt(part, 10);
        if (!isNaN(num) && num >= 1 && num <= pages.length) {
          removeIndexes.add(num);
        }
      }
    }

    setPages((prev) =>
      prev.map((p) => ({
        ...p,
        isRemoved: removeIndexes.has(p.pageNumber),
      }))
    );
  };

  const processRemovePages = async () => {
    const pagesToKeep = pages.filter((p) => !p.isRemoved);
    if (!file || pagesToKeep.length === 0 || isProcessing || isCheckingLimit) {
      alert('Cannot delete all pages! At least one page must remain in the PDF.');
      return;
    }

    if (pagesToKeep.length === pages.length) {
      alert('No pages marked for deletion. Please select at least one page to remove.');
      return;
    }

    setIsCheckingLimit(true);
    const canProceed = await checkAndConsumeLimit(1);
    if (!canProceed) {
      setIsCheckingLimit(false);
      return;
    }
    setIsCheckingLimit(false);

    setIsProcessing(true);
    setLoadingText('Removing selected pages...');
    setDownloadUrl(null);

    try {
      const { PDFDocument } = await loadPdfLib();
      const arrayBuffer = await file.arrayBuffer();
      const sourceDoc = await PDFDocument.load(arrayBuffer);

      const baseFileName = file.name.replace(/\.[^/.]+$/, '');
      const newPdfDoc = await PDFDocument.create();

      const indicesToCopy = pagesToKeep.map((p) => p.originalIndex);
      const copiedPages = await newPdfDoc.copyPages(sourceDoc, indicesToCopy);

      for (const page of copiedPages) {
        newPdfDoc.addPage(page);
      }

      const pdfBytes = await newPdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      setDownloadUrl(url);
      setDownloadName(`${baseFileName}_Removed.pdf`);
    } catch (error) {
      console.error(error);
      alert('Failed to remove pages from PDF. Please try again.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  const clearAll = () => {
    setFile(null);
    setPages([]);
    setDownloadUrl(null);
    setRemoveRangeInput('');
  };

  const downloadResult = () => {
    if (!downloadUrl) return;
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = downloadName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const removedCount = pages.filter((p) => p.isRemoved).length;
  const remainingCount = pages.length - removedCount;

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
              <span>Remove PDF Pages Online Free</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Select and delete unwanted pages, blank pages, or extra pages from your PDF file instantly.
            </p>
          </div>
        </div>

        {pages.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear File</span>
          </button>
        )}
      </div>

      {/* TOOL INTERACTIVE AREA */}
      {!file ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="glass-card border-2 border-dashed border-indigo-500/30 hover:border-indigo-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-indigo-950/10 group space-y-4"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept="application/pdf" 
            className="hidden" 
          />
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto text-red-400 group-hover:scale-110 transition-transform">
            <FileX className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select or Drag & Drop a PDF File</h3>
            <p className="text-xs text-gray-400">Click on pages to remove unwanted pdf pages easily</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>Fast & Private client-side page removal</span>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* OPTIONS BAR */}
          <div className="glass-card p-6 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white truncate max-w-[250px] sm:max-w-md">
                    {file.name}
                  </h4>
                  <p className="text-xs text-gray-400">
                    {formatSize(file.size)} • {remainingCount} of {pages.length} Pages Remaining
                  </p>
                </div>
              </div>

              <button
                onClick={processRemovePages}
                disabled={isProcessing || isCheckingLimit || removedCount === 0 || remainingCount === 0}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-red-600/20 w-full sm:w-auto justify-center"
              >
                <Trash2 className={`w-4 h-4 ${(isProcessing || isCheckingLimit) ? 'animate-spin' : ''}`} />
                <span>
                  {(isProcessing || isCheckingLimit) 
                    ? (loadingText || 'Processing...') 
                    : `Delete Selected Pages (${removedCount})`}
                </span>
              </button>
            </div>

            {/* RANGE INPUT */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-gray-300">Type Pages to Delete</label>
                  {removedCount > 0 && (
                    <button
                      onClick={resetAllPages}
                      className="text-[11px] text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Selection</span>
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={removeRangeInput}
                  onChange={(e) => applyRemoveRange(e.target.value)}
                  placeholder="e.g. 2, 4-6"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-all"
                />
              </div>

              <div className="text-xs text-gray-400 bg-white/5 p-3 rounded-xl border border-white/10 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Click any page card below to toggle it for removal. At least 1 page must remain.</span>
              </div>
            </div>
          </div>

          {/* SUCCESS CARD */}
          {downloadUrl && (
            <div className="glass-card p-6 border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Pages Removed Successfully!</h4>
                  <p className="text-xs text-emerald-300">Your updated PDF ({downloadName}) is ready for download.</p>
                </div>
              </div>

              <button
                onClick={downloadResult}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download New PDF</span>
              </button>
            </div>
          )}

          {/* LOADING STATE */}
          {isProcessing && pages.length === 0 && (
            <div className="glass-card p-12 text-center text-gray-300 space-y-3">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-400" />
              <p className="text-sm font-semibold">{loadingText}</p>
            </div>
          )}

          {/* PAGE THUMBNAILS GRID */}
          {pages.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Select Pages to Delete ({removedCount} Marked for Deletion)
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {pages.map((item, index) => (
                  <div
                    key={item.id}
                    onClick={() => togglePageRemoval(item.id)}
                    className={`glass-card p-3 rounded-2xl relative cursor-pointer transition-all duration-200 select-none border ${
                      item.isRemoved
                        ? 'border-red-500 bg-red-950/20 shadow-lg shadow-red-500/10'
                        : 'border-white/10 hover:border-indigo-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${
                        item.isRemoved 
                          ? 'bg-red-500/20 text-red-400 border-red-500/30' 
                          : 'bg-indigo-600/30 text-indigo-300 border-indigo-500/30'
                      }`}>
                        Page {index + 1}
                      </span>

                      {item.isRemoved ? (
                        <span className="flex items-center gap-1 text-[10px] text-red-400 font-bold bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-emerald-400 font-semibold">Keep</span>
                      )}
                    </div>

                    <div className="w-full aspect-[1/1.3] rounded-xl bg-black/40 overflow-hidden border border-white/10 flex items-center justify-center p-1 relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={item.previewUrl} 
                        alt={`Page ${item.pageNumber}`} 
                        className={`max-h-full max-w-full object-contain rounded transition-all ${
                          item.isRemoved ? 'opacity-30 grayscale blur-[1px]' : 'opacity-100'
                        }`}
                      />

                      {item.isRemoved && (
                        <div className="absolute inset-0 flex items-center justify-center bg-red-950/40">
                          <div className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg">
                            <Trash2 className="w-5 h-5" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* Upgrade Modal */}
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        message={limitMessage} 
      />

      {/* SEO & CONTENT SECTION WITH EXACT mt-50 GAP AND max-w-6xl MATCH */}
      <div className="mt-50 pt-16 border-t border-white/10 space-y-12 max-w-6xl mx-auto">
        
        {/* HERO SEO CONTENT */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Remove PDF Pages Online Free - <span className="text-indigo-400">Fast & Secure</span> Page Remover
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            Need to delete extra pages or remove blank pdf pages from your document? Our tool lets you <strong>remove pdf pages online free</strong> without installing software. Whether you want to <strong>remove unwanted pdf pages</strong>, delete duplicate pages, or <strong>remove and add pdf pages</strong> to update your document, our web-based tool handles it all securely in your browser.
          </p>
        </div>

        {/* HOW TO SECTION */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            How to Remove PDF Pages from PDF File easily
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center font-bold text-base">
                1
              </div>
              <h4 className="text-base font-bold text-white">Upload Your File</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Select your document to <strong>remove pdf pages</strong>. You can process files from any device to <strong>remove pdf pages mac</strong>, Windows, or <strong>remove pdf pages iphone</strong>.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-base">
                2
              </div>
              <h4 className="text-base font-bold text-white">Select Pages to Delete</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click thumbnails to <strong>remove some pdf pages</strong>, <strong>remove duplicate pdf pages</strong>, or type custom page ranges like &ldquo;2, 4-6&rdquo; to <strong>remove extra pdf pages</strong>.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-base">
                3
              </div>
              <h4 className="text-base font-bold text-white">Download New PDF</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click delete to process. Your updated document is generated instantly with <strong>remove pdf pages free</strong> functionality and no server uploads.
              </p>
            </div>
          </div>
        </div>

        {/* FEATURES GRID */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            Comprehensive PDF Editing: Add, Remove, Merge & Combine Pages
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Shield className="w-6 h-6 text-indigo-400" />
              <h4 className="text-sm font-bold text-white">100% Client-Side Privacy</h4>
              <p className="text-xs text-gray-400">
                Safely <strong>remove pdf pages online</strong> without privacy risks. Your files stay on your device completely offline.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Layers className="w-6 h-6 text-purple-400" />
              <h4 className="text-sm font-bold text-white">Merge & Remove Pages</h4>
              <p className="text-xs text-gray-400">
                Easily <strong>combine and remove pdf pages</strong> or <strong>merge and remove pdf pages</strong> in one workflow.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Plus className="w-6 h-6 text-yellow-400" />
              <h4 className="text-sm font-bold text-white">Remove & Add New Pages</h4>
              <p className="text-xs text-gray-400">
                Use our suite to <strong>remove pdf pages and add new</strong> pages, or <strong>add remove pdf pages online</strong> seamlessly.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Zap className="w-6 h-6 text-emerald-400" />
              <h4 className="text-sm font-bold text-white">Cross-Platform Support</h4>
              <p className="text-xs text-gray-400">
                Find out <strong>how to remove pdf pages on mac</strong> or <strong>how to remove pdf pages on iphone</strong> without complex software.
              </p>
            </div>
          </div>
        </div>

        {/* FAQ SECTION */}
        <div className="glass-card p-8 rounded-2xl border border-white/10 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>Frequently Asked Questions</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-300">
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How to remove pdf pages from pdf file online?</h4>
              <p className="text-gray-400 leading-relaxed">
                Simply upload your PDF, click on any thumbnail card to mark <strong>remove unwanted pdf pages</strong> or <strong>remove blank pdf pages</strong>, and click Delete. You get an instant download link to <strong>remove pdf pages free</strong>.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How to remove pdf pages on mac & Preview?</h4>
              <p className="text-gray-400 leading-relaxed">
                If you wonder <strong>how to remove pdf pages in preview</strong>, open the PDF in Preview, show thumbnails, select a page, and press Delete. Alternatively, use our tool to <strong>remove pdf pages mac</strong> online faster without opening apps.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How to remove pdf pages on iphone?</h4>
              <p className="text-gray-400 leading-relaxed">
                Wondering <strong>how to remove pdf pages on iphone</strong>? Open Safari, navigate to our free web page, select your PDF file, tap the thumbnails you want to delete, and download your clean PDF directly to your Files app.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Can I remove and add pdf pages online free?</h4>
              <p className="text-gray-400 leading-relaxed">
                Yes! You can <strong>remove and add pdf pages</strong>, perform <strong>remove and combine pdf pages</strong>, or use our PDF tools to <strong>remove pdf pages and add</strong> fresh content to your document in seconds.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}