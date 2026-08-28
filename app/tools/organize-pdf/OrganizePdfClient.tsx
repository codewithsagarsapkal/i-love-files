'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, Zap, CheckCircle,
  GripVertical, Layers, Shield, Clock, HelpCircle, Eye
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

interface PdfPageItem {
  id: string;
  originalIndex: number;
  pageNumber: number;
  previewUrl: string;
}

export default function OrganizePdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PdfPageItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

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

  // Dynamic Loader for PDF.js (Thumbnail Rendering)
  const loadPdfJs = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).pdfjsLib) {
        resolve((window as any).pdfjsLib);
        return;
      }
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

  // Handle PDF Selection and Render Page Thumbnails
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile || selectedFile.type !== 'application/pdf') {
      alert('Please upload a valid PDF file.');
      return;
    }

    setFile(selectedFile);
    setPdfUrl(null);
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
        const viewport = page.getViewport({ scale: 0.4 });
        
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
          });
        }
      }

      setPages(pageItems);
    } catch (error) {
      console.error('Error loading PDF:', error);
      alert('Failed to read PDF pages preview.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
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

    const updatedPages = [...pages];
    const [draggedItem] = updatedPages.splice(draggedIndex, 1);
    updatedPages.splice(targetIndex, 0, draggedItem);

    setPages(updatedPages);
    setDraggedIndex(null);
  };

  // Delete Single Page
  const removePage = (id: string) => {
    if (pages.length <= 1) {
      alert('A PDF must contain at least one page.');
      return;
    }
    setPages((prev) => prev.filter((item) => item.id !== id));
  };

  // Clear All
  const clearAll = () => {
    setFile(null);
    setPages([]);
    setPdfUrl(null);
  };

  // Save Organized PDF
  const processOrganization = async () => {
    if (!file || pages.length === 0 || isProcessing || isCheckingLimit) return;

    setIsCheckingLimit(true);
    const canProceed = await checkAndConsumeLimit(1);
    if (!canProceed) {
      setIsCheckingLimit(false);
      return;
    }
    setIsCheckingLimit(false);

    setIsProcessing(true);
    setLoadingText('Saving your organized PDF...');
    setPdfUrl(null);

    try {
      const { PDFDocument } = await loadPdfLib();
      const arrayBuffer = await file.arrayBuffer();
      const sourceDoc = await PDFDocument.load(arrayBuffer);
      const newPdfDoc = await PDFDocument.create();

      const indicesToCopy = pages.map((p) => p.originalIndex);
      const copiedPages = await newPdfDoc.copyPages(sourceDoc, indicesToCopy);

      for (const page of copiedPages) {
        newPdfDoc.addPage(page);
      }

      const pdfBytes = await newPdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
    } catch (error) {
      console.error(error);
      alert('Failed to organize PDF pages.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  // Download PDF
  const downloadPdf = () => {
    if (!pdfUrl) return;
    const a = document.createElement('a');
    a.href = pdfUrl;
    a.download = `Organized_${file?.name || 'document.pdf'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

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
              <span>Organize PDF</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Drag and drop pages to reorder or remove unnecessary pages easily.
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
            <Layers className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select or Drag & Drop a PDF File</h3>
            <p className="text-xs text-gray-400">Reorder pages visually with interactive thumbnails</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>Fast client-side PDF previewing</span>
          </div>
        </div>
      ) : (
        /* CONTROLS & HORIZONTAL PAGE GRID */
        <div className="space-y-6">
          
          {/* OPTIONS BAR */}
          <div className="glass-card p-6 space-y-4">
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
                onClick={processOrganization}
                disabled={isProcessing || isCheckingLimit}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-600/20 w-full sm:w-auto justify-center"
              >
                <RefreshCw className={`w-4 h-4 ${(isProcessing || isCheckingLimit) ? 'animate-spin' : ''}`} />
                <span>{(isProcessing || isCheckingLimit) ? (loadingText || 'Processing...') : 'Save Organized PDF'}</span>
              </button>
            </div>

            <p className="text-xs text-gray-400 flex items-center gap-2">
              <GripVertical className="w-4 h-4 text-indigo-400" />
              <span>Click and hold any page thumbnail to drag and reorder. Hover to delete individual pages.</span>
            </p>
          </div>

          {/* SUCCESS DOWNLOAD CARD */}
          {pdfUrl && (
            <div className="glass-card p-6 border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">PDF Organized Successfully!</h4>
                  <p className="text-xs text-emerald-300">Your modified PDF document is ready for download.</p>
                </div>
              </div>

              <button
                onClick={downloadPdf}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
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

          {/* 4 COLUMNS GRID VIEW (DRAG & DROP) */}
          {pages.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {pages.map((item, index) => (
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
                  {/* PAGE BADGE & DRAG HANDLE */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-[10px] font-extrabold">
                      Page {index + 1}
                    </span>
                    
                    <button
                      onClick={() => removePage(item.id)}
                      className="p-1 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-400 transition-all border border-red-500/30 opacity-80 group-hover:opacity-100"
                      title="Remove Page"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* THUMBNAIL PREVIEW */}
                  <div className="w-full aspect-[1/1.3] rounded-xl bg-black/40 overflow-hidden border border-white/10 flex items-center justify-center p-1 relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={item.previewUrl} 
                      alt={`Page ${item.pageNumber}`} 
                      className="max-h-full max-w-full object-contain rounded shadow"
                    />
                    
                    <div className="absolute inset-0 bg-indigo-950/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex items-center justify-center">
                      <GripVertical className="w-6 h-6 text-white/80" />
                    </div>
                  </div>

                  {/* ORIGINAL INDEX FOOTER */}
                  <div className="mt-2 text-center">
                    <span className="text-[10px] text-gray-400">
                      Original: #{item.pageNumber}
                    </span>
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

      {/* GAP & SEO CONTENT SECTION BELOW THE TOOL */}
      <div className="mt-50 max-w-6xl mx-auto pt-16 border-t border-white/10 space-y-12">
        
        {/* SEO HERO SECTION */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Fast, Free & Secure <span className="text-indigo-400">Organize PDF Files Online</span>
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            Looking for a simple way to <strong>organize pdf pages online free</strong>? Our powerful <strong>organizer pdf free</strong> tool lets you drag and drop pages, delete unwanted sections, and <strong>re organize pdf pages</strong> effortlessly in seconds without registering or paying fees.
          </p>
        </div>

        {/* HOW TO USE / STEPS */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            How to Organize PDF Pages Online Free in 3 Simple Steps
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-base">
                1
              </div>
              <h4 className="text-base font-bold text-white">Select PDF Document</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Upload your file to <strong>organize pdf online</strong>. Our engine generates real-time visual page thumbnails instantly.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-base">
                2
              </div>
              <h4 className="text-base font-bold text-white">Reorder & Organize Page PDF</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Drag cards to <strong>re organize pdf</strong> page order or click the trash icon to remove unnecessary pages from your <strong>organize page pdf</strong> selection.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-base">
                3
              </div>
              <h4 className="text-base font-bold text-white">Save & Download PDF</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click Save to export your new document. Easily <strong>combine and organize pdf</strong> layouts with 100% privacy and zero server uploads.
              </p>
            </div>
          </div>
        </div>

        {/* FEATURES GRID */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            Why Choose Our Organizer PDF Online Tool?
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Shield className="w-6 h-6 text-indigo-400" />
              <h4 className="text-sm font-bold text-white">Client-Side Privacy</h4>
              <p className="text-xs text-gray-400">
                Unlike web platforms, your <strong>organize pdf files</strong> operations occur entirely inside your browser for full confidentiality.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Zap className="w-6 h-6 text-yellow-400" />
              <h4 className="text-sm font-bold text-white">Ultra-Fast Processing</h4>
              <p className="text-xs text-gray-400">
                Instantly render page previews and <strong>re organize pdf pages online</strong> with high-speed WebAssembly document engine.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Eye className="w-6 h-6 text-purple-400" />
              <h4 className="text-sm font-bold text-white">Visual Drag & Drop</h4>
              <p className="text-xs text-gray-400">
                Preview exact thumbnails while you <strong>merge and organize pdf</strong> page sequences intuitively.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Clock className="w-6 h-6 text-emerald-400" />
              <h4 className="text-sm font-bold text-white">No Registration Needed</h4>
              <p className="text-xs text-gray-400">
                Use our <strong>organize pdf free</strong> tool on any device (Mac, Windows, iOS, Android) without setting up an account.
              </p>
            </div>
          </div>
        </div>

        {/* COMPARISON LIST */}
        <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-4">
          <h3 className="text-lg font-bold text-white">
            Alternative to Popular Online PDF Organizers
          </h3>
          <p className="text-xs text-gray-300 leading-relaxed">
            If you frequently search for options like <strong>ilovepdf organize pdf</strong>, <strong>organize pdf i love pdf</strong>, <strong>organize pdf 11zon</strong>, <strong>sejda organize pdf</strong>, <strong>smallpdf organize pdf</strong>, <strong>adobe organize pdf</strong>, or <strong>pdf24 organize pdf</strong>, our browser-native solution offers equivalent power with superior data security.
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-400 pt-2">
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span><strong>ilovepdf organize</strong> equivalent with local browser privacy</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span><strong>organizer i love pdf</strong> style thumbnail arrangement</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Fast <strong>organize pdf pages free</strong> without upload delays</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Seamless <strong>organize and merge pdf</strong> workflow support</span>
            </li>
          </ul>
        </div>

        {/* FREQUENTLY ASKED QUESTIONS (FAQS) */}
        <div className="glass-card p-8 rounded-2xl border border-white/10 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>Frequently Asked Questions (FAQs)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-300">
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How can I organize pdf pages online free?</h4>
              <p className="text-gray-400 leading-relaxed">
                Simply upload your document to our <strong>organizer pdf online</strong> tool, drag thumbnails to <strong>organize pdf pages</strong> into your ideal order, and click save to download your file.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Can I combine and organize pdf files together?</h4>
              <p className="text-gray-400 leading-relaxed">
                Yes! You can <strong>combine and organize pdf</strong> documents, re-arrange their sequence, or delete unwanted pages before finalizing your download.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How does this compare to organize pdf ilovepdf or Adobe?</h4>
              <p className="text-gray-400 leading-relaxed">
                Popular tools like <strong>ilovepdf organize pdf</strong> or <strong>adobe organize pdf</strong> process files on cloud servers. Our client-side application keeps your data on your machine.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Are my files stored online when I re organize pdf pages?</h4>
              <p className="text-gray-400 leading-relaxed">
                No files are stored or uploaded to external servers. Everything stays local on your browser for total protection.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}