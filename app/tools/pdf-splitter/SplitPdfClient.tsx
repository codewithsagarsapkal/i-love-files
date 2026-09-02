'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, Zap, CheckCircle,
  Scissors, CheckSquare, Square, Archive, Layers,
  HelpCircle, Shield, Clock, ChevronDown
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
  selected: boolean;
}

type SplitMode = 'merge' | 'zip';

export default function SplitPdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PdfPageItem[]>([]);
  const [splitMode, setSplitMode] = useState<SplitMode>('merge');
  const [rangeInput, setRangeInput] = useState<string>('');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Format File Size
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(bytes, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Helper: Convert array of selected page numbers into string range (e.g., [1,2,3,5,8,9,10] -> "1-3, 5, 8-10")
  const formatPageRanges = (selectedNumbers: number[]): string => {
    if (selectedNumbers.length === 0) return '';
    
    const sorted = [...selectedNumbers].sort((a, b) => a - b);
    const ranges: string[] = [];
    let start = sorted[0];
    let end = start;

    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] === end + 1) {
        end = sorted[i];
      } else {
        ranges.push(start === end ? `${start}` : `${start}-${end}`);
        start = sorted[i];
        end = start;
      }
    }
    ranges.push(start === end ? `${start}` : `${start}-${end}`);
    return ranges.join(', ');
  };

  // Dynamic Loaders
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

  // Handle PDF Selection and Render Thumbnails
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
            selected: true, // Default select all
          });
        }
      }

      setPages(pageItems);
      setRangeInput(`1-${totalPages}`);
    } catch (error) {
      console.error('Error loading PDF:', error);
      alert('Failed to read PDF pages.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  // Toggle Page Selection & Automatically Sync Range Input
  const togglePageSelect = (id: string) => {
    setPages((prev) => {
      const updatedPages = prev.map((p) =>
        p.id === id ? { ...p, selected: !p.selected } : p
      );
      
      const selectedNums = updatedPages
        .filter((p) => p.selected)
        .map((p) => p.pageNumber);
      
      setRangeInput(formatPageRanges(selectedNums));
      return updatedPages;
    });
  };

  // Select All / Deselect All & Sync Range Input
  const setAllSelection = (selected: boolean) => {
    setPages((prev) => {
      const updated = prev.map((p) => ({ ...p, selected }));
      const selectedNums = updated
        .filter((p) => p.selected)
        .map((p) => p.pageNumber);
      setRangeInput(formatPageRanges(selectedNums));
      return updated;
    });
  };

  // Parse Custom Range Input (e.g. "1-3, 5, 8-10")
  const applyRangeInput = (val: string) => {
    setRangeInput(val);
    if (!val.trim()) {
      setPages((prev) => prev.map((p) => ({ ...p, selected: false })));
      return;
    }

    const selectedIndexes = new Set<number>();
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
            selectedIndexes.add(i);
          }
        }
      } else {
        const num = parseInt(part, 10);
        if (!isNaN(num) && num >= 1 && num <= pages.length) {
          selectedIndexes.add(num);
        }
      }
    }

    setPages((prev) =>
      prev.map((p) => ({
        ...p,
        selected: selectedIndexes.has(p.pageNumber),
      }))
    );
  };

  // Split and Process PDF
  const processSplit = async () => {
    const selectedPages = pages.filter((p) => p.selected);
    if (!file || selectedPages.length === 0 || isProcessing) {
      alert('Please select at least one page to extract.');
      return;
    }

    setIsProcessing(true);
    setLoadingText('Splitting PDF pages...');
    setDownloadUrl(null);

    try {
      const { PDFDocument } = await loadPdfLib();
      const arrayBuffer = await file.arrayBuffer();
      const sourceDoc = await PDFDocument.load(arrayBuffer);

      const baseFileName = file.name.replace(/\.[^/.]+$/, '');

      if (splitMode === 'merge') {
        const newPdfDoc = await PDFDocument.create();
        const indicesToCopy = selectedPages.map((p) => p.originalIndex);
        const copiedPages = await newPdfDoc.copyPages(sourceDoc, indicesToCopy);

        for (const page of copiedPages) {
          newPdfDoc.addPage(page);
        }

        const pdfBytes = await newPdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);

        setDownloadUrl(url);
        setDownloadName(`${baseFileName}_Split.pdf`);
      } else {
        setLoadingText('Creating ZIP archive...');
        const JSZip = await loadJsZip();
        const zip = new JSZip();

        for (const item of selectedPages) {
          const singleDoc = await PDFDocument.create();
          const [copiedPage] = await singleDoc.copyPages(sourceDoc, [item.originalIndex]);
          singleDoc.addPage(copiedPage);

          const singlePdfBytes = await singleDoc.save();
          zip.file(`${baseFileName}_Page_${item.pageNumber}.pdf`, singlePdfBytes);
        }

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(zipBlob);

        setDownloadUrl(url);
        setDownloadName(`${baseFileName}_Pages.zip`);
      }
    } catch (error) {
      console.error(error);
      alert('Failed to split PDF. Please try again.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  // Clear All
  const clearAll = () => {
    setFile(null);
    setPages([]);
    setDownloadUrl(null);
    setRangeInput('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Trigger Download
  const downloadResult = () => {
    if (!downloadUrl) return;
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = downloadName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const selectedCount = pages.filter((p) => p.selected).length;

  const faqs = [
    {
      q: "Is this PDF splitter online free to use?",
      a: "Yes! Our pdf splitter online free tool allows you to split PDF documents and extract pages without any hidden charges or mandatory subscriptions."
    },
    {
      q: "Are my PDF files safe on iLoveFiles?",
      a: "Absolutely. Unlike cloud conversion tools, our pdf page split technology processes your document client-side in WebAssembly/JS. Your files stay on your device and are never uploaded to any cloud server."
    },
    {
      q: "Can I split PDF pages into individual separate files?",
      a: "Yes. Select 'Separate PDFs (ZIP)' mode, and our tool will generate an individual PDF for each selected page packed inside a download-ready ZIP archive."
    },
    {
      q: "How is this different from Adobe PDF Split or iLovePDF?",
      a: "While adobe pdf split requires software installation and i love pdf split processes files on cloud servers, iLoveFiles runs 100% locally in your browser for instant speed and max privacy."
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-gray-900 dark:text-gray-100">
      
      {/* 1. TOOL HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 text-gray-700 dark:text-gray-300 transition-all shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <span>Split PDF</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Extract specific pages or split your PDF into multiple smaller documents on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        {pages.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* 2. DROPZONE AREA */}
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
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <Scissors className="w-8 h-8 shrink-0" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop a PDF File</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Extract pages or split into individual PDF files online free</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free & Secure browser processing — No uploads needed</span>
          </div>
        </div>
      ) : (
        /* CONTROLS & PAGE SELECTION GRID */
        <div className="space-y-6">
          
          {/* OPTIONS BAR */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-gray-200 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[250px] sm:max-w-md">
                    {file.name}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{formatSize(file.size)} • {pages.length} Pages</p>
                </div>
              </div>

              <button
                onClick={processSplit}
                disabled={isProcessing || selectedCount === 0}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20 w-full sm:w-auto justify-center"
              >
                <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                <span>{isProcessing ? (loadingText || 'Processing...') : `Split Selected (${selectedCount})`}</span>
              </button>
            </div>

            {/* SPLIT OPTIONS & RANGE SELECTION */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* MODE SELECTION */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-gray-600 dark:text-gray-400">Extraction Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setSplitMode('merge')}
                    className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                      splitMode === 'merge'
                        ? 'bg-gradient-to-r from-violet-600 to-pink-600 border-transparent text-white shadow-md'
                        : 'bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:border-violet-500/50'
                    }`}
                  >
                    <Layers className="w-4 h-4" />
                    <span>Merge into 1 PDF</span>
                  </button>

                  <button
                    onClick={() => setSplitMode('zip')}
                    className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                      splitMode === 'zip'
                        ? 'bg-gradient-to-r from-violet-600 to-pink-600 border-transparent text-white shadow-md'
                        : 'bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:border-violet-500/50'
                    }`}
                  >
                    <Archive className="w-4 h-4" />
                    <span>Separate PDFs (ZIP)</span>
                  </button>
                </div>
              </div>

              {/* QUICK RANGE INPUT & BULK ACTION */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase text-gray-600 dark:text-gray-400">Custom Page Range</label>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setAllSelection(true)}
                      className="text-[11px] font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                    >
                      Select All
                    </button>
                    <span className="text-gray-400">•</span>
                    <button
                      onClick={() => setAllSelection(false)}
                      className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={rangeInput}
                  onChange={(e) => applyRangeInput(e.target.value)}
                  placeholder="e.g. 1-3, 5, 8-10"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 transition-all"
                />
              </div>

            </div>
          </div>

          {/* AD SLOT 1: ACTION BANNER BELOW CONTROLS */}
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

          {/* SUCCESS DOWNLOAD CARD */}
          {downloadUrl && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">PDF Split Successfully!</h4>
                  <p className="text-xs text-emerald-600 dark:text-emerald-300">Your extracted file ({downloadName}) is ready.</p>
                </div>
              </div>

              <button
                onClick={downloadResult}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download File</span>
              </button>
            </div>
          )}

          {/* LOADING STATE */}
          {isProcessing && pages.length === 0 && (
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-12 text-center text-gray-600 dark:text-gray-300 space-y-3 rounded-2xl">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-violet-500" />
              <p className="text-sm font-semibold">{loadingText}</p>
            </div>
          )}

          {/* PAGE THUMBNAILS SELECTION GRID */}
          {pages.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Select Pages ({selectedCount}/{pages.length} Selected)
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {pages.map((item, index) => (
                  <div
                    key={item.id}
                    onClick={() => togglePageSelect(item.id)}
                    className={`bg-white dark:bg-white/[0.03] p-3 rounded-2xl relative cursor-pointer transition-all duration-200 select-none border shadow-sm ${
                      item.selected
                        ? 'border-violet-500 bg-violet-500/5 dark:bg-violet-950/20 ring-1 ring-violet-500'
                        : 'border-gray-200/90 dark:border-white/5 opacity-60 hover:opacity-100'
                    }`}
                  >
                    {/* CHECKBOX BADGE */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 text-[10px] font-extrabold">
                        Page {index + 1}
                      </span>

                      {item.selected ? (
                        <CheckSquare className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                      ) : (
                        <Square className="w-4 h-4 text-gray-400" />
                      )}
                    </div>

                    {/* THUMBNAIL PREVIEW */}
                    <div className="w-full aspect-[1/1.3] rounded-xl bg-gray-100 dark:bg-black/40 overflow-hidden border border-gray-200 dark:border-white/10 flex items-center justify-center p-1 relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={item.previewUrl} 
                        alt={`Page ${item.pageNumber}`} 
                        className="max-h-full max-w-full object-contain rounded shadow-sm"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* AD SLOT 2: MIDDLE BANNER BEFORE SEO CONTENT */}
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

      {/* 3. SEO CONTENT & FAQ SECTION */}
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-12">
        
        {/* HERO TITLE & INTRO */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Split PDF Files Online Free – <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">Fast, Secure & Easy</span>
          </h2>
          <p className="text-[15px] leading-relaxed text-gray-600 dark:text-gray-400 font-normal">
            Looking for a fast and reliable <strong>pdf splitter online free</strong> tool? With <strong>ilovefiles</strong>, 
            you can easily perform <strong>pdf split online</strong> actions right inside your Web browser. Whether you need to extract 
            specific <strong>pdf split pages online</strong>, separate large documents into smaller files, or perform 
            <strong>pdf split and merge</strong> operations, our client-side tool provides ultimate security and lightning speed.
          </p>
        </div>

        {/* KEY FEATURES GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Private</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Processed locally inside browser memory without uploading.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Lightning Fast</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Instant page previews and fast PDF extraction.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Flexible Split Modes</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Extract to single PDF or separate pages inside ZIP.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Unlimited Access</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              No daily limits, account setups, or hidden costs.
            </p>
          </div>
        </div>

        {/* HOW TO SPLIT PDF STEP BY STEP */}
        <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-8 rounded-2xl space-y-6 shadow-sm">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center sm:text-left">
            How to Split PDF Pages Online for Free
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <div className="w-8 h-8 rounded-lg bg-violet-600 text-white font-black text-xs flex items-center justify-center">1</div>
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Upload PDF File</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400">Click or drag & drop your <strong>pdf file split</strong> document into the upload box above.</p>
            </div>

            <div className="space-y-2">
              <div className="w-8 h-8 rounded-lg bg-violet-600 text-white font-black text-xs flex items-center justify-center">2</div>
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Select Pages or Ranges</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400">Click thumbnails or enter range strings to pick exact <strong>pdf split pages</strong> you need.</p>
            </div>

            <div className="space-y-2">
              <div className="w-8 h-8 rounded-lg bg-violet-600 text-white font-black text-xs flex items-center justify-center">3</div>
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Choose Output Mode</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400">Select "Merge into 1 PDF" or "Separate PDFs (ZIP)" depending on your workflow requirement.</p>
            </div>

            <div className="space-y-2">
              <div className="w-8 h-8 rounded-lg bg-violet-600 text-white font-black text-xs flex items-center justify-center">4</div>
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white">Download Result</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400">Click <strong>Split Selected</strong> and download your new PDF document instantly.</p>
            </div>
          </div>
        </div>

        {/* DETAILED CONTENT & ALTERNATIVES COMPARISON */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            The Best Free Online PDF Splitter Tool
          </h3>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Whether you are looking for an alternative to <strong>adobe pdf split</strong> or popular services like <strong>ilovepdf pdf split</strong> and <strong>i love pdf split pages</strong>, <strong>ilovefiles</strong> gives you a lighter, completely free solution. Many users searching for <strong>i love pdf split</strong> prefer our client-side processing because it works without waiting for file uploads or queue delays.
          </p>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            In business and daily workflows, negotiation books like <em>"PDF Never Split the Difference"</em> teach us to make careful decisions. Similarly, when handling document management, using a trusted <strong>pdf splitter free</strong> ensures that you only share the exact pages required without compromising sensitive information in rest of the file.
          </p>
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