'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, Zap, CheckCircle,
  GripVertical, Plus, ArrowUp, ArrowDown, Merge, Shield, Clock, Layers, HelpCircle, ChevronDown
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 🔴 APNI ADSENSE SLOT IDs YAHA ADD KAREIN
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

// Toggle for Ads Visibility
const SHOW_ADS = false; // Live/Production par true karein

interface PdfFileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount: number;
  previewUrl: string;
  isLoadingPreview?: boolean;
}

export default function PdfMergerClient() {
  const [pdfFiles, setPdfFiles] = useState<PdfFileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [mergedPdfUrl, setMergedPdfUrl] = useState<string | null>(null);

  // Drag and Drop State
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Format File Size
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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

  // Handle File Select & Render Thumbnails
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const selectedFiles = Array.from(e.target.files).filter(
      (f) => f.type === 'application/pdf'
    );

    if (selectedFiles.length === 0) {
      alert('Please upload valid PDF files.');
      return;
    }

    if (pdfFiles.length + selectedFiles.length > 30) {
      alert('Browser stability ke liye ek baar me maximum 30 PDFs hi merge karein.');
      return;
    }

    setMergedPdfUrl(null);

    const newItems: PdfFileItem[] = selectedFiles.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      name: file.name,
      size: file.size,
      pageCount: 0,
      previewUrl: '',
      isLoadingPreview: true,
    }));

    setPdfFiles((prev) => [...prev, ...newItems]);
    if (fileInputRef.current) fileInputRef.current.value = '';

    try {
      const pdfjsLib = await loadPdfJs();

      for (const item of newItems) {
        try {
          const arrayBuffer = await item.file.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          const pageCount = pdf.numPages;

          const firstPage = await pdf.getPage(1);
          const viewport = firstPage.getViewport({ scale: 0.35 });

          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.height = viewport.height;
          canvas.width = viewport.width;

          let previewUrl = '';
          if (context) {
            await firstPage.render({ canvasContext: context, viewport }).promise;
            previewUrl = canvas.toDataURL('image/jpeg', 0.8);
          }

          setPdfFiles((prev) =>
            prev.map((p) =>
              p.id === item.id
                ? { ...p, pageCount, previewUrl, isLoadingPreview: false }
                : p
            )
          );
        } catch (err) {
          console.error(`Failed to load preview for ${item.name}`, err);
          setPdfFiles((prev) =>
            prev.map((p) =>
              p.id === item.id ? { ...p, isLoadingPreview: false } : p
            )
          );
        }
      }
    } catch (error) {
      console.error('Error initializing PDF engine:', error);
    }
  };

  // Drag & Drop Handlers
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetIndex: number) => {
    if (draggedIndex === null || draggedIndex === targetIndex) return;

    const updatedFiles = [...pdfFiles];
    const [draggedItem] = updatedFiles.splice(draggedIndex, 1);
    updatedFiles.splice(targetIndex, 0, draggedItem);

    setPdfFiles(updatedFiles);
    setDraggedIndex(null);
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const updated = [...pdfFiles];
    const temp = updated[index - 1];
    updated[index - 1] = updated[index];
    updated[index] = temp;
    setPdfFiles(updated);
  };

  const moveDown = (index: number) => {
    if (index === pdfFiles.length - 1) return;
    const updated = [...pdfFiles];
    const temp = updated[index + 1];
    updated[index + 1] = updated[index];
    updated[index] = temp;
    setPdfFiles(updated);
  };

  const removeFile = (id: string) => {
    setPdfFiles((prev) => prev.filter((item) => item.id !== id));
  };

  const clearAll = () => {
    setPdfFiles([]);
    setMergedPdfUrl(null);
  };

  // Process PDF Merge
  const processMerge = async () => {
    if (pdfFiles.length < 2) {
      alert('Please upload at least 2 PDF files to merge.');
      return;
    }

    if (isProcessing) return;

    setIsProcessing(true);
    setLoadingText('Merging PDF files...');
    setMergedPdfUrl(null);

    try {
      const { PDFDocument } = await loadPdfLib();
      const mergedPdf = await PDFDocument.create();

      for (let i = 0; i < pdfFiles.length; i++) {
        const item = pdfFiles[i];
        setLoadingText(`Merging file ${i + 1} of ${pdfFiles.length}: ${item.name}`);

        const arrayBuffer = await item.file.arrayBuffer();
        const srcDoc = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());

        for (const page of copiedPages) {
          mergedPdf.addPage(page);
        }
      }

      const pdfBytes = await mergedPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      setMergedPdfUrl(url);
    } catch (error) {
      console.error('Merge error:', error);
      alert('Failed to merge PDF files. Please try again.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  const downloadMergedPdf = () => {
    if (!mergedPdfUrl) return;
    const a = document.createElement('a');
    a.href = mergedPdfUrl;
    a.download = `Merged_Document.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const totalPagesCount = pdfFiles.reduce((acc, curr) => acc + curr.pageCount, 0);

  const faqs = [
    {
      q: "Is PDF Merge online completely free to use?",
      a: "Yes, our PDF merger on ilovefiles is completely free with no usage limits, paywalls, or account registrations required."
    },
    {
      q: "Are my sensitive PDF files secure?",
      a: "Absolutely. All processing occurs locally in your web browser. Your private documents are never uploaded to any remote server."
    },
    {
      q: "Can I reorder PDF files before merging?",
      a: "Yes! You can drag and drop file cards or use the quick arrow buttons to set the exact sequence before combining."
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
              <span>PDF Merge Online</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Combine multiple PDF files into one single organized document on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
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

      {/* 2. DROPZONE OR CONTROL STATE */}
      {pdfFiles.length === 0 ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white dark:bg-white/[0.02] border-2 border-dashed border-violet-500/30 hover:border-violet-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-violet-50 dark:hover:bg-violet-950/10 group flex flex-col items-center justify-center gap-4 shadow-sm min-h-[260px]"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            multiple
            accept="application/pdf" 
            className="hidden" 
          />
          
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <Merge className="w-8 h-8 shrink-0" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop PDF Files</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Combine 2 or more PDF documents effortlessly</p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free, Secure & Ultra-Fast client-side PDF merger</span>
          </div>
        </div>
      ) : (
        /* CONTROLS & PDF GRID VIEW */
        <div className="space-y-6">
          
          {/* TOOL CONTROLS BAR */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                    {pdfFiles.length} PDF Files Selected
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Total {totalPagesCount} Pages across all files</p>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 transition-all border border-gray-200 dark:border-white/10 flex items-center justify-center gap-2 flex-1 sm:flex-initial"
                >
                  <Plus className="w-4 h-4 text-violet-500" />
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
                  disabled={isProcessing || pdfFiles.length < 2}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20 flex-1 sm:flex-initial"
                >
                  <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>{isProcessing ? (loadingText || 'Processing...') : 'Merge PDFs'}</span>
                </button>
              </div>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
              <GripVertical className="w-4 h-4 text-violet-500" />
              <span>Drag and drop PDF cards to reorder the sequence before merging files.</span>
            </p>
          </div>

          {/* SUCCESS DOWNLOAD CARD */}
          {mergedPdfUrl && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">PDFs Merged Successfully!</h4>
                  <p className="text-xs text-emerald-600 dark:text-emerald-300">Your combined PDF document is ready for instant free download.</p>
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

          {/* LOADING STATE */}
          {isProcessing && (
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-8 rounded-2xl text-center space-y-3">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-violet-500" />
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">{loadingText}</p>
            </div>
          )}

          {/* AD SLOT 1: BELOW CONTROLS BAR */}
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

          {/* GRID PREVIEW OF UPLOADED PDFS */}
          {pdfFiles.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Merge Sequence ({pdfFiles.length} Files)
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4">
                {pdfFiles.map((item, index) => (
                  <div 
                    key={item.id}
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={handleDragOver}
                    onDrop={() => handleDrop(index)}
                    className={`bg-white dark:bg-white/[0.03] p-3 rounded-2xl relative group transition-all duration-200 cursor-grab active:cursor-grabbing border ${
                      draggedIndex === index 
                        ? 'opacity-40 border-violet-500 scale-95' 
                        : 'border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 hover:shadow-xl'
                    }`}
                  >
                    {/* CARD HEADER / INDEX & ACTIONS */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 text-[10px] font-extrabold">
                        #{index + 1}
                      </span>
                      
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => moveUp(index)}
                          disabled={index === 0}
                          className="p-1 rounded bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300 disabled:opacity-20 transition-all"
                          title="Move Left/Up"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => moveDown(index)}
                          disabled={index === pdfFiles.length - 1}
                          className="p-1 rounded bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300 disabled:opacity-20 transition-all"
                          title="Move Right/Down"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => removeFile(item.id)}
                          className="p-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 transition-all border border-red-500/20"
                          title="Remove File"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* THUMBNAIL PREVIEW */}
                    <div className="w-full aspect-[1/1.3] rounded-xl bg-gray-50 dark:bg-black/40 overflow-hidden border border-gray-200 dark:border-white/10 flex items-center justify-center p-1 relative">
                      {item.isLoadingPreview ? (
                        <div className="flex flex-col items-center gap-1.5 text-violet-500">
                          <RefreshCw className="w-5 h-5 animate-spin" />
                          <span className="text-[10px] text-gray-400">Loading...</span>
                        </div>
                      ) : item.previewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img 
                          src={item.previewUrl} 
                          alt={item.name} 
                          className="max-h-full max-w-full object-contain rounded shadow-sm"
                        />
                      ) : (
                        <FileText className="w-10 h-10 text-gray-400" />
                      )}
                      
                      <div className="absolute inset-0 bg-violet-950/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex items-center justify-center">
                        <GripVertical className="w-6 h-6 text-white" />
                      </div>
                    </div>

                    {/* FILE DETAILS */}
                    <div className="mt-2.5 space-y-0.5">
                      <h4 className="text-xs font-semibold text-gray-900 dark:text-white truncate" title={item.name}>
                        {item.name}
                      </h4>
                      <div className="flex items-center justify-between text-[10px] text-gray-500 dark:text-gray-400">
                        <span>{item.pageCount > 0 ? `${item.pageCount} ${item.pageCount === 1 ? 'Page' : 'Pages'}` : 'PDF'}</span>
                        <span>{formatSize(item.size)}</span>
                      </div>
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
            key="pdf-middle-horizontal-ad"
            slotId={AD_SLOTS.MIDDLE_BANNER}
            className="w-full h-[90px] sm:h-[120px]"
            format="horizontal"
          />
        </div>
      )}

      {/* 3. SEO & INFORMATIONAL CONTENT SECTION */}
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-12">
        
        {/* SEO HERO SECTION */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Fast, Free & Secure <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">PDF Merge Online</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Need to combine multiple PDF files into one single organized document? Our free online PDF merger on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span> allows you to seamlessly join 2 or more PDF documents inside your browser without installing software or creating an account.
          </p>
        </div>

        {/* HOW TO USE / STEPS */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center">
            How to Merge PDF Files Online in 3 Steps
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-white/[0.03] p-6 rounded-2xl border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-base border border-violet-500/20">
                1
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Upload PDF Files</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click <span className="text-gray-900 dark:text-white font-semibold">Select PDF Files</span> or drag & drop multiple documents into the dropzone.
              </p>
            </div>

            <div className="bg-white dark:bg-white/[0.03] p-6 rounded-2xl border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-pink-500/10 text-pink-600 dark:text-pink-400 flex items-center justify-center font-bold text-base border border-pink-500/20">
                2
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Reorder & Organize</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Drag and drop cards or use quick controls to reorder pages and set the perfect sequence for your combined PDF.
              </p>
            </div>

            <div className="bg-white dark:bg-white/[0.03] p-6 rounded-2xl border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-base border border-emerald-500/20">
                3
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Merge & Download Free</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click <span className="text-gray-900 dark:text-white font-semibold">Merge PDFs</span> to generate your unified file and hit download instantly with zero quality loss.
              </p>
            </div>
          </div>
        </div>

        {/* FEATURES GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Privacy Protected</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              All merging happens locally inside your browser. Your sensitive files never leave your device.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Lightning Fast Engine</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Powered by modern WebAssembly technology, merging multiple PDF files takes just seconds without lag.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Unlimited Usage</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              No daily limits, no hidden paywalls, and no account required to merge your PDF files.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">No Installation Needed</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Access PDF Merge online free from any PC, Mac, Android, or iPhone with no software download required.
            </p>
          </div>
        </div>

        {/* ACCORDION FAQS */}
        <div className="space-y-8 max-w-4xl mx-auto pt-4">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Got Questions?</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">Frequently Asked Questions</h3>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <details key={idx} className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/40 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm">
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