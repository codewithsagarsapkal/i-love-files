'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, Zap, CheckCircle,
  RotateCcw, AlertTriangle, FileX, Shield, Layers, HelpCircle, Plus, ChevronDown
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 🔴 AD SLOTS FOR THIS TOOL
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false; // Live production par true karein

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
  
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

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
    if (!file || pagesToKeep.length === 0 || isProcessing) {
      alert('Cannot delete all pages! At least one page must remain in the PDF.');
      return;
    }

    if (pagesToKeep.length === pages.length) {
      alert('No pages marked for deletion. Please select at least one page to remove.');
      return;
    }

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
    if (fileInputRef.current) fileInputRef.current.value = '';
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

  const faqs = [
   {
      q: "How to remove pdf pages from pdf file online?",
      a: "Simply upload your PDF to iLoveFiles, click on any thumbnail card to mark unwanted or blank pages, and click Delete Selected Pages. You get an instant download link for your updated PDF."
    },
    {
      q: "How to remove pdf pages on mac & Preview?",
      a: "To remove PDF pages in Preview on Mac, open the PDF, show the sidebar thumbnails, select the page you want to remove, and press Delete. Alternatively, use our free online tool on iLoveFiles to process it instantly in any browser without opening desktop apps."
    },
    {
      q: "How to remove pdf pages on iphone?",
      a: "Open Safari on your iPhone, navigate to ilovefiles.in, select your PDF file, tap on the page thumbnails you wish to delete, and download your updated PDF directly into your Files app."
    },
    {
      q: "Can I remove and add pdf pages online free?",
      a: "Yes! You can remove pages using this tool, and use our other PDF editing tools on iLoveFiles to merge or add fresh content to your document in seconds."
    },
    {
      q: "Is my document safe when removing PDF pages?",
      a: "100% safe. All file processing happens locally in your web browser using client-side JavaScript. Your private files are never uploaded to any remote server or cloud."
    },
    {
      q: "Can I select and delete multiple PDF pages at once?",
      a: "Yes! You can select as many page thumbnails as you want or specify custom page ranges to delete multiple pages simultaneously in a single click."
    },
    {
      q: "Will deleting pages lower the quality of the remaining pages?",
      a: "No. The original formatting, text clarity, vector elements, and images of the remaining pages stay 100% untouched and preserved."
    },
    {
      q: "Does removing pages help reduce PDF file size?",
      a: "Yes! By deleting extra, duplicate, or blank pages, you strip away unneeded objects and media, resulting in a noticeably smaller output PDF file."
    },
    {
      q: "Do I need to sign up or install software to use this tool?",
      a: "No registration, email address, subscription, or software installation is required. You can start removing PDF pages instantly on any device."
    },
    {
      q: "How do I spot and delete blank pages from my PDF?",
      a: "Our tool generates clear visual thumbnail previews for every page in your PDF document, making it easy to spot blank pages and click to select them for removal."
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-gray-900 dark:text-gray-100">
      
      {/* 1. HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 text-gray-700 dark:text-gray-300 transition-all shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <span>Remove PDF Pages Online Free</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Select and delete unwanted pages, blank pages, or extra pages from your PDF file instantly on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        {pages.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear File</span>
          </button>
        )}
      </div>

      {/* 2. TOOL INTERACTIVE AREA */}
      {!file ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white dark:bg-white/[0.02] border-2 border-dashed border-violet-500/30 hover:border-violet-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-violet-50 dark:hover:bg-violet-950/10 group flex flex-col items-center justify-center gap-4 shadow-sm min-h-[260px]"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept="application/pdf" 
            className="hidden" 
          />
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-600 dark:text-red-400 group-hover:scale-110 transition-transform">
            <FileX className="w-8 h-8 shrink-0" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop a PDF File</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Click on pages to remove unwanted PDF pages easily</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>Fast & Private client-side page removal — No server uploads</span>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* OPTIONS BAR */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-gray-200 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[250px] sm:max-w-md">
                    {file.name}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {formatSize(file.size)} • {remainingCount} of {pages.length} Pages Remaining
                  </p>
                </div>
              </div>

              <button
                onClick={processRemovePages}
                disabled={isProcessing || removedCount === 0 || remainingCount === 0}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-red-600/20 w-full sm:w-auto justify-center"
              >
                <Trash2 className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                <span>
                  {isProcessing 
                    ? (loadingText || 'Processing...') 
                    : `Delete Selected Pages (${removedCount})`}
                </span>
              </button>
            </div>

            {/* RANGE INPUT */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Type Pages to Delete</label>
                  {removedCount > 0 && (
                    <button
                      onClick={resetAllPages}
                      className="text-[11px] text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1 font-medium"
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-black/30 border border-gray-200 dark:border-white/10 text-xs text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-red-500 transition-all"
                />
              </div>

              <div className="text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-white/5 p-3 rounded-xl border border-gray-200 dark:border-white/10 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Click any page card below to toggle it for removal. At least 1 page must remain.</span>
              </div>
            </div>
          </div>

          {/* AD SLOT 1: BELOW TOOL CONTROLS */}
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

          {/* SUCCESS CARD */}
          {downloadUrl && (
            <div className="p-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">Pages Removed Successfully!</h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">Your updated PDF ({downloadName}) is ready for download.</p>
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
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-12 text-center text-gray-700 dark:text-gray-300 rounded-2xl shadow-sm space-y-3">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-violet-600 dark:text-violet-400" />
              <p className="text-sm font-semibold">{loadingText}</p>
            </div>
          )}

          {/* PAGE THUMBNAILS GRID */}
          {pages.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Select Pages to Delete ({removedCount} Marked for Deletion)
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {pages.map((item, index) => (
                  <div
                    key={item.id}
                    onClick={() => togglePageRemoval(item.id)}
                    className={`bg-white dark:bg-white/[0.03] p-3 rounded-2xl relative cursor-pointer transition-all duration-200 select-none border shadow-sm ${
                      item.isRemoved
                        ? 'border-red-500 bg-red-500/5 dark:bg-red-950/20 shadow-lg shadow-red-500/10'
                        : 'border-gray-200/90 dark:border-white/5 hover:border-violet-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${
                        item.isRemoved 
                          ? 'bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/30' 
                          : 'bg-violet-500/10 text-violet-600 dark:text-violet-300 border-violet-500/20'
                      }`}>
                        Page {index + 1}
                      </span>

                      {item.isRemoved ? (
                        <span className="flex items-center gap-1 text-[10px] text-red-600 dark:text-red-400 font-bold bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">Keep</span>
                      )}
                    </div>

                    <div className="w-full aspect-[1/1.3] rounded-xl bg-gray-100 dark:bg-black/40 overflow-hidden border border-gray-200 dark:border-white/10 flex items-center justify-center p-1 relative">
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
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-12 max-w-6xl mx-auto">
        
        {/* HERO SEO CONTENT */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Remove PDF Pages Online Free - <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">Fast & Secure</span> Page Remover
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Need to delete extra pages or remove blank PDF pages from your document? Our tool lets you remove PDF pages online free without installing software. Whether you want to remove unwanted PDF pages, delete duplicate pages, or remove and add PDF pages to update your document, our web-based tool handles it all securely in your browser.
          </p>
        </div>

        {/* HOW TO SECTION */}
        <div className="space-y-6">
          <h3 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white text-center">
            How to Remove PDF Pages from PDF File Easily
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center font-bold text-base">
                1
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Upload Your File</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Select your document to remove PDF pages. You can process files from any device to remove PDF pages on Mac, Windows, or remove PDF pages on iPhone.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-base">
                2
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Select Pages to Delete</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click thumbnails to remove some PDF pages, remove duplicate PDF pages, or type custom page ranges like &ldquo;2, 4-6&rdquo; to remove extra PDF pages.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-base">
                3
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Download New PDF</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click delete to process. Your updated document is generated instantly with remove PDF pages free functionality and zero server uploads.
              </p>
            </div>
          </div>
        </div>

        {/* FEATURES GRID */}
        <div className="space-y-6">
          <h3 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white text-center">
            Comprehensive PDF Editing: Add, Remove, Merge & Combine Pages
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Client-Side Privacy</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Safely remove PDF pages online without privacy risks. Your files stay on your device completely offline.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Merge & Remove Pages</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Easily combine and remove PDF pages or merge and remove PDF pages in one smooth workflow.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Plus className="w-6 h-6 text-amber-500" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Remove & Add New Pages</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Use our suite to remove PDF pages and add new pages, or add remove PDF pages online seamlessly.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Zap className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Cross-Platform Support</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Find out how to remove PDF pages on Mac or how to remove PDF pages on iPhone without complex software.
              </p>
            </div>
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