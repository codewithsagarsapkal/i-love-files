'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, Zap, CheckCircle,
  RotateCw, RotateCcw, ArrowLeft as ArrowL, ArrowRight as ArrowR, LayoutGrid
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

interface PdfPageItem {
  id: string;
  originalPageIndex: number; // 0-indexed
  pageNumber: number; // 1-indexed for display
  rotation: number; // 0, 90, 180, 270
  previewUrl: string;
}

export default function PdfOrganizerPage() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PdfPageItem[]>([]);
  const [isLoadingPages, setIsLoadingPages] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  // Universal Upgrade Modal States
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  // Dynamic CDN Loader for PDF.js (for rendering page thumbnails)
  const loadPdfJs = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).pdfjsLib) {
        resolve((window as any).pdfjsLib);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.onload = () => {
        const pdfjs = (window as any).pdfjsLib;
        pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve(pdfjs);
      };
      script.onerror = () => reject(new Error('Failed to load PDF.js library.'));
      document.body.appendChild(script);
    });
  };

  // Dynamic CDN Loader for pdf-lib (for generating modified PDF)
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

  // Render Page to Data URL Canvas Thumbnail
  const renderPageThumbnail = async (pdfDoc: any, pageNum: number): Promise<string> => {
    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: 0.3 }); // Small thumbnail scale
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    if (context) {
      await page.render({ canvasContext: context, viewport }).promise;
    }
    return canvas.toDataURL('image/jpeg', 0.8);
  };

  // Handle PDF Selection & Parse Pages
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];

    if (file.type !== 'application/pdf') {
      alert('Please upload a valid PDF file.');
      return;
    }

    setPdfFile(file);
    setIsLoadingPages(true);
    setDownloadUrl(null);
    setPages([]);

    try {
      const pdfjsLib = await loadPdfJs();
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const totalNumPages = pdfDoc.numPages;

      const pageItems: PdfPageItem[] = [];

      for (let i = 1; i <= totalNumPages; i++) {
        const previewUrl = await renderPageThumbnail(pdfDoc, i);
        pageItems.push({
          id: Math.random().toString(36).substring(2, 9),
          originalPageIndex: i - 1,
          pageNumber: i,
          rotation: 0,
          previewUrl,
        });
      }

      setPages(pageItems);
    } catch (error) {
      console.error(error);
      alert('Could not parse PDF. Make sure it is not password protected.');
    } finally {
      setIsLoadingPages(false);
    }
  };

  // Rotate Page
  const rotatePage = (id: string, direction: 'cw' | 'ccw') => {
    setPages((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const delta = direction === 'cw' ? 90 : -90;
        let newRot = (p.rotation + delta) % 360;
        if (newRot < 0) newRot += 360;
        return { ...p, rotation: newRot };
      })
    );
    setDownloadUrl(null);
  };

  // Move Page Position Left/Right
  const movePage = (index: number, direction: 'left' | 'right') => {
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= pages.length) return;

    const updated = [...pages];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setPages(updated);
    setDownloadUrl(null);
  };

  // Delete Page
  const deletePage = (id: string) => {
    if (pages.length <= 1) {
      alert('PDF must have at least one page remaining.');
      return;
    }
    setPages((prev) => prev.filter((p) => p.id !== id));
    setDownloadUrl(null);
  };

  // Save & Export Modified PDF
  const exportPdf = async () => {
    if (!pdfFile || pages.length === 0 || isExporting || isCheckingLimit) return;

    // 1. Limit Check Step
    setIsCheckingLimit(true);
    const canProceed = await checkAndConsumeLimit(1);
    if (!canProceed) {
      setIsCheckingLimit(false);
      return;
    }
    setIsCheckingLimit(false);

    setIsExporting(true);
    setDownloadUrl(null);

    try {
      const { PDFDocument, degrees } = await loadPdfLib();
      const arrayBuffer = await pdfFile.arrayBuffer();
      const srcDoc = await PDFDocument.load(arrayBuffer);
      const newDoc = await PDFDocument.create();

      for (const pageItem of pages) {
        const [copiedPage] = await newDoc.copyPages(srcDoc, [pageItem.originalPageIndex]);
        
        // Add rotation on top of existing rotation
        if (pageItem.rotation !== 0) {
          const currentRotation = copiedPage.getRotation().angle;
          copiedPage.setRotation(degrees((currentRotation + pageItem.rotation) % 360));
        }

        newDoc.addPage(copiedPage);
      }

      const pdfBytes = await newDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
    } catch (error) {
      console.error(error);
      alert('Failed to generate organized PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  // Download Output PDF
  const triggerDownload = () => {
    if (!downloadUrl) return;
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = `Organized_${pdfFile?.name || 'document.pdf'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Reset
  const clearAll = () => {
    setPdfFile(null);
    setPages([]);
    setDownloadUrl(null);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 relative">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>PDF Page Organizer & Rotator</span>
              <Sparkles className="w-5 h-5 text-teal-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Reorder, rotate, or delete individual pages from your PDF with visual previews.
            </p>
          </div>
        </div>

        {pdfFile && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Reset Document</span>
          </button>
        )}
      </div>

      {/* DROPZONE */}
      {!pdfFile ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="glass-card border-2 border-dashed border-teal-500/30 hover:border-teal-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-teal-950/10 group space-y-4"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept="application/pdf" 
            className="hidden" 
          />
          <div className="w-16 h-16 rounded-2xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mx-auto text-teal-400 group-hover:scale-110 transition-transform">
            <LayoutGrid className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select or Drag & Drop PDF File</h3>
            <p className="text-xs text-gray-400">Choose a PDF file to reorder, rotate or remove pages</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>100% Private local processing</span>
          </div>
        </div>
      ) : (
        /* WORKSPACE & PAGE GRID */
        <div className="space-y-6">
          
          {/* CONTROLS BAR */}
          <div className="glass-card p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-teal-400" />
                <span className="truncate max-w-[200px] sm:max-w-[350px]">{pdfFile.name}</span>
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                {pages.length} Pages • Use controls on each page thumbnail to modify.
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 rounded-xl glass-card hover:bg-white/10 text-xs font-semibold text-gray-300 transition-all border border-white/10 flex-1 sm:flex-none"
              >
                Change File
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileSelect} 
                accept="application/pdf" 
                className="hidden" 
              />

              <button
                onClick={exportPdf}
                disabled={isExporting || isCheckingLimit || pages.length === 0}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-teal-600/20 flex-1 sm:flex-none"
              >
                <RefreshCw className={`w-4 h-4 ${(isExporting || isCheckingLimit) ? 'animate-spin' : ''}`} />
                <span>{(isExporting || isCheckingLimit) ? 'Processing...' : 'Save & Export PDF'}</span>
              </button>
            </div>
          </div>

          {/* EXPORT SUCCESS CARD */}
          {downloadUrl && (
            <div className="glass-card p-6 border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Organized PDF Ready!</h4>
                  <p className="text-xs text-emerald-300">Your modified PDF has been generated successfully.</p>
                </div>
              </div>

              <button
                onClick={triggerDownload}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </button>
            </div>
          )}

          {/* LOADING PREVIEWS SPINNER */}
          {isLoadingPages ? (
            <div className="glass-card p-12 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-teal-400 animate-spin mx-auto" />
              <p className="text-sm font-semibold text-white">Rendering PDF Page Thumbnails...</p>
            </div>
          ) : (
            /* PAGES THUMBNAIL GRID */
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {pages.map((p, index) => (
                <div 
                  key={p.id}
                  className="glass-card p-3 rounded-xl border border-white/10 hover:border-teal-500/50 transition-all flex flex-col items-center justify-between gap-3 group relative"
                >
                  {/* PAGE BADGE */}
                  <div className="w-full flex items-center justify-between text-[11px] font-bold text-gray-400 border-b border-white/10 pb-2">
                    <span>Page {index + 1}</span>
                    {p.rotation !== 0 && (
                      <span className="text-teal-400 text-[10px] bg-teal-500/10 px-1.5 py-0.5 rounded border border-teal-500/20">
                        {p.rotation}°
                      </span>
                    )}
                  </div>

                  {/* THUMBNAIL PREVIEW WITH ROTATION */}
                  <div className="w-full h-40 bg-black/40 rounded-lg overflow-hidden flex items-center justify-center p-2 border border-white/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={p.previewUrl} 
                      alt={`Page ${index + 1}`} 
                      className="max-h-full max-w-full object-contain transition-transform duration-300 shadow-md"
                      style={{ transform: `rotate(${p.rotation}deg)` }}
                    />
                  </div>

                  {/* TOOLBAR BUTTONS */}
                  <div className="w-full grid grid-cols-5 gap-1 pt-2 border-t border-white/10">
                    <button
                      onClick={() => movePage(index, 'left')}
                      disabled={index === 0}
                      className="p-1.5 rounded-lg glass-card hover:bg-white/10 text-gray-300 disabled:opacity-20 transition-all flex items-center justify-center"
                      title="Move Left"
                    >
                      <ArrowL className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => rotatePage(p.id, 'ccw')}
                      className="p-1.5 rounded-lg glass-card hover:bg-white/10 text-teal-300 transition-all flex items-center justify-center"
                      title="Rotate Counter-clockwise"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => rotatePage(p.id, 'cw')}
                      className="p-1.5 rounded-lg glass-card hover:bg-white/10 text-teal-300 transition-all flex items-center justify-center"
                      title="Rotate Clockwise"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => movePage(index, 'right')}
                      disabled={index === pages.length - 1}
                      className="p-1.5 rounded-lg glass-card hover:bg-white/10 text-gray-300 disabled:opacity-20 transition-all flex items-center justify-center"
                      title="Move Right"
                    >
                      <ArrowR className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => deletePage(p.id)}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all border border-red-500/20 flex items-center justify-center"
                      title="Delete Page"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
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

    </div>
  );
}