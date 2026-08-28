'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, Zap, CheckCircle,
  Scissors, CheckSquare, Square, Archive, Sliders, Layers,
  HelpCircle, ShieldCheck, FileCheck, Layers3, Cpu
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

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
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState<string>('');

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
    return parseFloat((bytes / Math.pow(bytes, i)).toFixed(2)) + ' ' + sizes[i];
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

  // Toggle Page Selection
  const togglePageSelect = (id: string) => {
    setPages((prev) =>
      prev.map((p) => (p.id === id ? { ...p, selected: !p.selected } : p))
    );
  };

  // Select All / Deselect All
  const setAllSelection = (selected: boolean) => {
    setPages((prev) => prev.map((p) => ({ ...p, selected })));
    setRangeInput(selected && pages.length > 0 ? `1-${pages.length}` : '');
  };

  // Parse Custom Range Input (e.g. "1-3, 5, 8-10")
  const applyRangeInput = (val: string) => {
    setRangeInput(val);
    if (!val.trim()) return;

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
    if (!file || selectedPages.length === 0 || isProcessing || isCheckingLimit) {
      alert('Please select at least one page to extract.');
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
    setLoadingText('Splitting PDF pages...');
    setDownloadUrl(null);

    try {
      const { PDFDocument } = await loadPdfLib();
      const arrayBuffer = await file.arrayBuffer();
      const sourceDoc = await PDFDocument.load(arrayBuffer);

      const baseFileName = file.name.replace(/\.[^/.]+$/, '');

      if (splitMode === 'merge') {
        // Extract selected pages into 1 single PDF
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
        // Extract selected pages as individual PDFs in a ZIP archive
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
              <span>Split PDF</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Extract specific pages or split your PDF into multiple smaller documents online free.
            </p>
          </div>
        </div>

        {pages.length > 0 && (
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
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400 group-hover:scale-110 transition-transform">
            <Scissors className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select or Drag & Drop a PDF File</h3>
            <p className="text-xs text-gray-400">Extract pages or split into individual PDF files online free</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>Fast client-side PDF extraction</span>
          </div>
        </div>
      ) : (
        /* CONTROLS & PAGE SELECTION GRID */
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
                  <p className="text-xs text-gray-400">{formatSize(file.size)} • {pages.length} Pages</p>
                </div>
              </div>

              <button
                onClick={processSplit}
                disabled={isProcessing || isCheckingLimit || selectedCount === 0}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-600/20 w-full sm:w-auto justify-center"
              >
                <RefreshCw className={`w-4 h-4 ${(isProcessing || isCheckingLimit) ? 'animate-spin' : ''}`} />
                <span>{(isProcessing || isCheckingLimit) ? (loadingText || 'Processing...') : `Split Selected (${selectedCount})`}</span>
              </button>
            </div>

            {/* SPLIT OPTIONS & RANGE SELECTION */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* MODE SELECTION */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-300">Extraction Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setSplitMode('merge')}
                    className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                      splitMode === 'merge'
                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                        : 'glass-card border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    <Layers className="w-4 h-4" />
                    <span>Merge into 1 PDF</span>
                  </button>

                  <button
                    onClick={() => setSplitMode('zip')}
                    className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all ${
                      splitMode === 'zip'
                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                        : 'glass-card border-white/10 text-gray-400 hover:text-white'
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
                  <label className="text-xs font-semibold text-gray-300">Custom Page Range</label>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setAllSelection(true)}
                      className="text-[11px] text-indigo-400 hover:underline"
                    >
                      Select All
                    </button>
                    <span className="text-gray-600">•</span>
                    <button
                      onClick={() => setAllSelection(false)}
                      className="text-[11px] text-gray-400 hover:underline"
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

            </div>
          </div>

          {/* SUCCESS DOWNLOAD CARD */}
          {downloadUrl && (
            <div className="glass-card p-6 border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">PDF Split Successfully!</h4>
                  <p className="text-xs text-emerald-300">Your extracted file ({downloadName}) is ready.</p>
                </div>
              </div>

              <button
                onClick={downloadResult}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download File</span>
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

          {/* PAGE THUMBNAILS SELECTION GRID */}
          {pages.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Select Pages ({selectedCount}/{pages.length} Selected)
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {pages.map((item, index) => (
                  <div
                    key={item.id}
                    onClick={() => togglePageSelect(item.id)}
                    className={`glass-card p-3 rounded-2xl relative cursor-pointer transition-all duration-200 select-none border ${
                      item.selected
                        ? 'border-indigo-500 bg-indigo-950/20 shadow-lg shadow-indigo-500/10'
                        : 'border-white/10 opacity-50 hover:opacity-80'
                    }`}
                  >
                    {/* CHECKBOX BADGE */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-[10px] font-extrabold">
                        Page {index + 1}
                      </span>

                      {item.selected ? (
                        <CheckSquare className="w-4 h-4 text-indigo-400" />
                      ) : (
                        <Square className="w-4 h-4 text-gray-500" />
                      )}
                    </div>

                    {/* THUMBNAIL PREVIEW */}
                    <div className="w-full aspect-[1/1.3] rounded-xl bg-black/40 overflow-hidden border border-white/10 flex items-center justify-center p-1 relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={item.previewUrl} 
                        alt={`Page ${item.pageNumber}`} 
                        className="max-h-full max-w-full object-contain rounded shadow"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* Upgrade Modal Integration */}
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        message={limitMessage} 
      />

      {/* ========================================================= */}
      {/* SEO CONTENT SECTION WITH EXACT mt-50 GAP AS REQUESTED */}
      {/* ========================================================= */}
      <section className="mt-50 pt-8 border-t border-white/10 space-y-12 text-gray-300">
        
        {/* HERO TITLE & INTRO */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Split PDF Files Online Free – Fast, Secure & Easy
          </h2>
          <p className="text-sm leading-relaxed text-gray-400">
            Looking for a fast and reliable <strong>pdf splitter online free</strong> tool? With <strong>iLoveFiles</strong>, 
            you can easily perform <strong>pdf split online</strong> actions right inside your Web browser. Whether you need to extract 
            specific <strong>pdf split pages online</strong>, separate large documents into smaller files, or perform 
            <strong>pdf split and merge</strong> operations, our client-side tool provides ultimate security and lightning speed.
          </p>
        </div>

        {/* KEY FEATURES GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 space-y-3 rounded-2xl border border-white/10">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">100% Secure Client-Side Splitting</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Unlike traditional tools, your <strong>pdf file split online</strong> processing happens directly inside your browser. Your files are never uploaded to remote servers, giving you complete privacy.
            </p>
          </div>

          <div className="glass-card p-6 space-y-3 rounded-2xl border border-white/10">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <Layers3 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Flexible Split Modes</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Choose to extract selected <strong>pdf split pages</strong> into one single combined document or export every single page as individual PDF files inside a compressed ZIP archive.
            </p>
          </div>

          <div className="glass-card p-6 space-y-3 rounded-2xl border border-white/10">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Instant Page Preview</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Preview thumbnails of every page before performing a <strong>pdf page split</strong>. Enter custom range combinations like "1-3, 5, 8-10" for precise control.
            </p>
          </div>
        </div>

        {/* HOW TO SPLIT PDF STEP BY STEP */}
        <div className="glass-card p-8 rounded-2xl space-y-6 border border-white/10">
          <h3 className="text-xl font-bold text-white text-center sm:text-left">
            How to Split PDF Pages Online for Free
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center">1</div>
              <h4 className="text-sm font-semibold text-white">Upload PDF File</h4>
              <p className="text-xs text-gray-400">Click or drag & drop your <strong>pdf file split</strong> document into the upload box above.</p>
            </div>

            <div className="space-y-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center">2</div>
              <h4 className="text-sm font-semibold text-white">Select Pages or Ranges</h4>
              <p className="text-xs text-gray-400">Click thumbnails or enter range strings to pick exact <strong>pdf split pages</strong> you need.</p>
            </div>

            <div className="space-y-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center">3</div>
              <h4 className="text-sm font-semibold text-white">Choose Output Mode</h4>
              <p className="text-xs text-gray-400">Select "Merge into 1 PDF" or "Separate PDFs (ZIP)" depending on your workflow requirement.</p>
            </div>

            <div className="space-y-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-black text-xs flex items-center justify-center">4</div>
              <h4 className="text-sm font-semibold text-white">Download Result</h4>
              <p className="text-xs text-gray-400">Click <strong>Split Selected</strong> and download your new PDF document instantly.</p>
            </div>
          </div>
        </div>

        {/* DETAILED CONTENT & ALTERNATIVES COMPARISON */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-white">
            The Best Free Online PDF Splitter Tool
          </h3>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            Whether you are looking for an alternative to <strong>adobe pdf split</strong> or popular services like <strong>ilovepdf pdf split</strong> and <strong>i love pdf split pages</strong>, <strong>iLoveFiles</strong> gives you a lighter, completely free solution. Many users searching for <strong>i love pdf split</strong> prefer our client-side processing because it works without waiting for file uploads or queue delays.
          </p>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            In business and daily workflows, negotiation books like <em>"PDF Never Split the Difference"</em> teach us to make careful decisions. Similarly, when handling document management, using a trusted <strong>pdf splitter free</strong> ensures that you only share the exact pages required without compromising sensitive information in rest of the file.
          </p>
        </div>

        {/* FREQUENTLY ASKED QUESTIONS (FAQ) */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>Frequently Asked Questions (FAQs)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-card p-5 rounded-xl border border-white/10 space-y-2">
              <h4 className="text-sm font-bold text-white">Is this PDF splitter online free to use?</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Yes! Our <strong>pdf splitter online free</strong> allows you to split PDF documents and extract pages without any hidden charges or mandatory subscriptions.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl border border-white/10 space-y-2">
              <h4 className="text-sm font-bold text-white">Are my PDF files safe on iLoveFiles?</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Absolutely. Unlike cloud conversion tools, our <strong>pdf page split</strong> technology processes your document client-side in WebAssembly/JS. Your files stay on your device.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl border border-white/10 space-y-2">
              <h4 className="text-sm font-bold text-white">Can I split PDF pages into individual separate files?</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Yes. Select "Separate PDFs (ZIP)" mode, and our tool will generate a individual PDF for each selected page packed inside a download-ready ZIP archive.
              </p>
            </div>

            <div className="glass-card p-5 rounded-xl border border-white/10 space-y-2">
              <h4 className="text-sm font-bold text-white">How is this different from Adobe PDF Split or iLovePDF?</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                While <strong>adobe pdf split</strong> requires software installation and <strong>i love pdf split</strong> processes files on cloud servers, <strong>iLoveFiles</strong> runs 100% locally in your browser for instant speed and max privacy.
              </p>
            </div>
          </div>
        </div>

      </section>

    </div>
  );
}