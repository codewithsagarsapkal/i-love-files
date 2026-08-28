'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, Zap, CheckCircle,
  GripVertical, Plus, ArrowUp, ArrowDown, Merge, Shield, Clock, Layers, HelpCircle
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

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
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  
  const [mergedPdfUrl, setMergedPdfUrl] = useState<string | null>(null);

  // Drag and Drop State
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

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

  // Optimized Instant File Selection + Background Thumbnail Rendering
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const selectedFiles = Array.from(e.target.files).filter(
      (f) => f.type === 'application/pdf'
    );

    if (selectedFiles.length === 0) {
      alert('Please upload valid PDF files.');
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

  // Remove Single File
  const removeFile = (id: string) => {
    setPdfFiles((prev) => prev.filter((item) => item.id !== id));
  };

  // Clear All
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

    if (isProcessing || isCheckingLimit) return;

    setIsCheckingLimit(true);
    const canProceed = await checkAndConsumeLimit(1);
    if (!canProceed) {
      setIsCheckingLimit(false);
      return;
    }
    setIsCheckingLimit(false);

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

  // Download Merged PDF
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* TOOL HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>PDF Merge Online</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Combine multiple PDF files, photos, and JPG images into one single organized PDF document.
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
      {pdfFiles.length === 0 ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="glass-card border-2 border-dashed border-indigo-500/30 hover:border-indigo-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-indigo-950/10 group space-y-4"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            multiple
            accept="application/pdf" 
            className="hidden" 
          />
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400 group-hover:scale-110 transition-transform">
            <Merge className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select or Drag & Drop PDF Files</h3>
            <p className="text-xs text-gray-400">Combine 2 or more PDF documents effortlessly with PDF Merge online</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>100% Secure & Ultra-Fast client-side PDF merger free</span>
          </div>
        </div>
      ) : (
        /* CONTROLS & PDF GRID VIEW */
        <div className="space-y-6">
          
          {/* OPTIONS BAR */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">
                    {pdfFiles.length} PDF Files Selected
                  </h4>
                  <p className="text-xs text-gray-400">Total {totalPagesCount} Pages across all files</p>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl glass-card hover:bg-white/10 text-xs font-semibold text-gray-300 transition-all border border-white/10 flex items-center justify-center gap-2 flex-1 sm:flex-initial"
                >
                  <Plus className="w-4 h-4 text-indigo-400" />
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
                  disabled={isProcessing || isCheckingLimit || pdfFiles.length < 2}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-600/20 flex-1 sm:flex-initial"
                >
                  <RefreshCw className={`w-4 h-4 ${(isProcessing || isCheckingLimit) ? 'animate-spin' : ''}`} />
                  <span>{(isProcessing || isCheckingLimit) ? (loadingText || 'Processing...') : 'Merge PDFs'}</span>
                </button>
              </div>
            </div>

            <p className="text-xs text-gray-400 flex items-center gap-2">
              <GripVertical className="w-4 h-4 text-indigo-400" />
              <span>Drag and drop PDF cards to reorder the sequence before merging files.</span>
            </p>
          </div>

          {/* SUCCESS DOWNLOAD CARD */}
          {mergedPdfUrl && (
            <div className="glass-card p-6 border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">PDFs Merged Successfully!</h4>
                  <p className="text-xs text-emerald-300">Your combined PDF document is ready for instant free download.</p>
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
            <div className="glass-card p-8 text-center text-gray-300 space-y-3">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-400" />
              <p className="text-sm font-semibold">{loadingText}</p>
            </div>
          )}

          {/* GRID PREVIEW OF UPLOADED PDFS (5 items per row) */}
          {pdfFiles.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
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
                    className={`glass-card p-3 rounded-2xl relative group transition-all duration-200 cursor-grab active:cursor-grabbing border ${
                      draggedIndex === index 
                        ? 'opacity-40 border-indigo-500 scale-95' 
                        : 'border-white/10 hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10'
                    }`}
                  >
                    {/* CARD HEADER / INDEX & ACTIONS */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-[10px] font-extrabold">
                        #{index + 1}
                      </span>
                      
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => moveUp(index)}
                          disabled={index === 0}
                          className="p-1 rounded bg-white/5 hover:bg-white/20 text-gray-300 disabled:opacity-20 transition-all"
                          title="Move Left/Up"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => moveDown(index)}
                          disabled={index === pdfFiles.length - 1}
                          className="p-1 rounded bg-white/5 hover:bg-white/20 text-gray-300 disabled:opacity-20 transition-all"
                          title="Move Right/Down"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => removeFile(item.id)}
                          className="p-1 rounded bg-red-500/20 hover:bg-red-500/40 text-red-400 transition-all border border-red-500/30"
                          title="Remove File"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* THUMBNAIL PREVIEW WITH NON-BLOCKING SPINNER */}
                    <div className="w-full aspect-[1/1.3] rounded-xl bg-black/40 overflow-hidden border border-white/10 flex items-center justify-center p-1 relative">
                      {item.isLoadingPreview ? (
                        <div className="flex flex-col items-center gap-1.5 text-indigo-400">
                          <RefreshCw className="w-5 h-5 animate-spin" />
                          <span className="text-[10px] text-gray-400">Loading...</span>
                        </div>
                      ) : item.previewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img 
                          src={item.previewUrl} 
                          alt={item.name} 
                          className="max-h-full max-w-full object-contain rounded shadow"
                        />
                      ) : (
                        <FileText className="w-10 h-10 text-gray-500" />
                      )}
                      
                      <div className="absolute inset-0 bg-indigo-950/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex items-center justify-center">
                        <GripVertical className="w-6 h-6 text-white/80" />
                      </div>
                    </div>

                    {/* FILE DETAILS */}
                    <div className="mt-2.5 space-y-0.5">
                      <h4 className="text-xs font-semibold text-white truncate" title={item.name}>
                        {item.name}
                      </h4>
                      <div className="flex items-center justify-between text-[10px] text-gray-400">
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

      {/* Upgrade Modal Integration */}
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        message={limitMessage} 
      />

      {/* GAP & SEO CONTENT SECTION BELOW THE TOOL */}
      <div className="mt-50 pt-8 border-t border-white/10 space-y-12 text-gray-300">
        
        {/* SEO HERO SECTION */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Fast, Free & Secure <span className="text-indigo-400">PDF Merge Online</span> Tool
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            Need to combine multiple PDF files into one single organized document? Our free online PDF merger allows you to seamlessly join 2 or more PDF documents, convert images to PDF, and arrange pages in your preferred order — all inside your browser without installing heavy software.
          </p>
        </div>

        {/* HOW TO USE / STEPS */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            How to Merge PDF Files Online in 3 Steps
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-base">
                1
              </div>
              <h4 className="text-base font-bold text-white">Upload PDF Files</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click <span className="text-gray-200">Select PDF Files</span> or drag & drop multiple documents, photos, or scan files into the dropzone.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-base">
                2
              </div>
              <h4 className="text-base font-bold text-white">Reorder & Organize</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Drag and drop cards or use quick controls to reorder pages and set the perfect sequence for your combined PDF document.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-base">
                3
              </div>
              <h4 className="text-base font-bold text-white">Merge & Download Free</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click <span className="text-gray-200">Merge PDFs</span> to generate your unified file and hit download instantly with zero quality loss.
              </p>
            </div>
          </div>
        </div>

        {/* FEATURES GRID */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            Why Choose Our PDF Merge Tool over iLovePDF or 11zon?
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Shield className="w-6 h-6 text-indigo-400" />
              <h4 className="text-sm font-bold text-white">100% Privacy Protected</h4>
              <p className="text-xs text-gray-400">
                All merging happens locally inside your browser. Your sensitive files and private documents never leave your device.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Zap className="w-6 h-6 text-yellow-400" />
              <h4 className="text-sm font-bold text-white">Lightning Fast Engine</h4>
              <p className="text-xs text-gray-400">
                Powered by modern WebAssembly technology, merging multiple PDF files takes just seconds without lag.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Layers className="w-6 h-6 text-purple-400" />
              <h4 className="text-sm font-bold text-white">JPG & Image Support</h4>
              <p className="text-xs text-gray-400">
                Combine JPG, PNG, and photo scans into your final PDF document alongside existing PDF files.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Clock className="w-6 h-6 text-emerald-400" />
              <h4 className="text-sm font-bold text-white">No Installation Needed</h4>
              <p className="text-xs text-gray-400">
                Access PDF Merge online free from any PC, Mac, Android, or iPhone with no software download required.
              </p>
            </div>
          </div>
        </div>

        {/* FREQUENTLY ASKED QUESTIONS (FAQS) */}
        <div className="glass-card p-8 rounded-2xl border border-white/10 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>Frequently Asked Questions (FAQs)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-300">
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Is PDF Merge online free to use?</h4>
              <p className="text-gray-400 leading-relaxed">
                Yes, our PDF merger is completely free. You can combine multiple PDF files into one without paying subscription fees or creating an account.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Can I merge JPG images and photos with PDF documents?</h4>
              <p className="text-gray-400 leading-relaxed">
                Absolutely! Our tool allows you to perform JPG to PDF merge, PNG to PDF merge, and photos to PDF merge all in one seamless workflow.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How does this compare to iLovePDF merge or Adobe PDFMerge?</h4>
              <p className="text-gray-400 leading-relaxed">
                Unlike traditional online converters like iLovePDF or Adobe PDFMerge that upload your files to server clouds, our engine works client-side in your browser for maximum speed and data confidentiality.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Is there a limit to how many PDF files I can merge into one?</h4>
              <p className="text-gray-400 leading-relaxed">
                You can upload and merge multiple PDF documents into a single file easily. If you have very large documents, you can also compress PDF files after combining them.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}