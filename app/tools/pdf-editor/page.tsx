'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, FileText, Zap, CheckCircle,
  Edit3, Type, RotateCw, ChevronLeft, ChevronRight,
  Layers, Sliders, Eye
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

export default function PdfEditorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  
  // Page Rotations State (pageIndex -> degrees)
  const [rotations, setRotations] = useState<{ [key: number]: number }>({});
  
  // Text Overlay / Watermark State
  const [watermarkText, setWatermarkText] = useState<string>('');
  const [textSize, setTextSize] = useState<number>(30);
  const [textColor, setTextColor] = useState<string>('#6366f1'); // Default Indigo
  const [textOpacity, setTextOpacity] = useState<number>(0.5);

  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  
  const [editedPdfUrl, setEditedPdfUrl] = useState<string | null>(null);

  // Universal Upgrade Modal States
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [limitMessage, setLimitMessage] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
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
  const checkAndConsumeLimit = async (count: number = 1): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      const GUEST_LIMIT = 5;
      const usage = parseInt(localStorage.getItem('ilovefiles_guest_pdf_usage') || '0', 10);
      
      if (usage >= GUEST_LIMIT) {
        setLimitMessage('Free guest limit reached. Please log in to continue.');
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

  // Render Current Page Canvas
  const renderPageCanvas = async (pageNum: number) => {
    if (!file) return;
    try {
      const pdfjsLib = await loadPdfJs();
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const page = await pdf.getPage(pageNum);

      const rotationDegrees = rotations[pageNum] || 0;
      const viewport = page.getViewport({ scale: 0.8, rotation: rotationDegrees });

      const canvas = canvasRef.current;
      if (!canvas) return;

      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      if (context) {
        await page.render({ canvasContext: context, viewport }).promise;

        // Render Watermark Preview on Canvas if exists
        if (watermarkText.trim()) {
          context.save();
          context.font = `bold ${textSize * 0.8}px sans-serif`;
          context.fillStyle = textColor;
          context.globalAlpha = textOpacity;
          context.textAlign = 'center';
          context.textBaseline = 'middle';
          context.translate(canvas.width / 2, canvas.height / 2);
          context.rotate(-Math.PI / 4); // Diagonal placement
          context.fillText(watermarkText, 0, 0);
          context.restore();
        }
      }
    } catch (err) {
      console.error('Canvas render error:', err);
    }
  };

  // Re-render Canvas on Controls Change
  useEffect(() => {
    if (file && totalPages > 0) {
      renderPageCanvas(currentPage);
    }
  }, [file, currentPage, rotations, watermarkText, textSize, textColor, textOpacity]);

  // Handle PDF Selection
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile || selectedFile.type !== 'application/pdf') {
      alert('Please upload a valid PDF file.');
      return;
    }

    setFile(selectedFile);
    setEditedPdfUrl(null);
    setIsProcessing(true);
    setLoadingText('Loading PDF document...');

    try {
      const pdfjsLib = await loadPdfJs();
      const arrayBuffer = await selectedFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

      setTotalPages(pdf.numPages);
      setCurrentPage(1);
      setRotations({});
      setWatermarkText('');
    } catch (error) {
      console.error('Error loading PDF:', error);
      alert('Failed to read PDF pages.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  // Rotate Current Page Clockwise
  const rotateCurrentPage = () => {
    setRotations((prev) => {
      const current = prev[currentPage] || 0;
      const nextDegree = (current + 90) % 360;
      return { ...prev, [currentPage]: nextDegree };
    });
  };

  // Rotate All Pages Clockwise
  const rotateAllPages = () => {
    setRotations((prev) => {
      const updated: { [key: number]: number } = {};
      const currentBase = prev[currentPage] || 0;
      const nextDegree = (currentBase + 90) % 360;
      for (let i = 1; i <= totalPages; i++) {
        updated[i] = nextDegree;
      }
      return updated;
    });
  };

  // Convert Hex Color to RGB (0 - 1) for PDF-Lib
  const hexToRgbRatio = (hex: string) => {
    let cleanHex = hex.replace('#', '');
    if (cleanHex.length === 3) {
      cleanHex = cleanHex.split('').map((c) => c + c).join('');
    }
    const num = parseInt(cleanHex, 16);
    return {
      r: ((num >> 16) & 255) / 255,
      g: ((num >> 8) & 255) / 255,
      b: (num & 255) / 255,
    };
  };

  // Save and Export Edited PDF
  const processSavePdf = async () => {
    if (!file || totalPages === 0 || isProcessing || isCheckingLimit) return;

    setIsCheckingLimit(true);
    const canProceed = await checkAndConsumeLimit(1);
    if (!canProceed) {
      setIsCheckingLimit(false);
      return;
    }
    setIsCheckingLimit(false);

    setIsProcessing(true);
    setLoadingText('Saving your edited PDF...');
    setEditedPdfUrl(null);

    try {
      const { PDFDocument, degrees, rgb, StandardFonts } = await loadPdfLib();
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      const pdfPages = pdfDoc.getPages();
      const rgbColor = hexToRgbRatio(textColor);

      pdfPages.forEach((page: any, index: number) => {
        const pageNum = index + 1;

        // Apply Rotations
        if (rotations[pageNum]) {
          const currentRotation = page.getRotation().angle || 0;
          page.setRotation(degrees((currentRotation + rotations[pageNum]) % 360));
        }

        // Apply Text Overlay / Watermark
        if (watermarkText.trim()) {
          const { width, height } = page.getSize();
          page.drawText(watermarkText, {
            x: width / 2 - (watermarkText.length * textSize) / 4,
            y: height / 2,
            size: textSize,
            font: font,
            color: rgb(rgbColor.r, rgbColor.g, rgbColor.b),
            opacity: textOpacity,
            rotate: degrees(45),
          });
        }
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      setEditedPdfUrl(url);
    } catch (error) {
      console.error(error);
      alert('Failed to save edited PDF.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  // Clear All
  const clearAll = () => {
    setFile(null);
    setTotalPages(0);
    setCurrentPage(1);
    setRotations({});
    setWatermarkText('');
    setEditedPdfUrl(null);
  };

  // Trigger Download
  const downloadResult = () => {
    if (!editedPdfUrl) return;
    const a = document.createElement('a');
    a.href = editedPdfUrl;
    a.download = `Edited_${file?.name || 'document.pdf'}`;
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
              <span>PDF Editor</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Rotate pages, add custom text or watermarks, and export modified PDF files.
            </p>
          </div>
        </div>

        {file && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear File</span>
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
            <Edit3 className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select or Drag & Drop a PDF File</h3>
            <p className="text-xs text-gray-400">Add text overlays, watermarks, or rotate pages</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>Fast browser-side PDF editing & privacy protection</span>
          </div>
        </div>
      ) : (
        /* EDITOR INTERFACE */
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
                  <p className="text-xs text-gray-400">{formatSize(file.size)} • {totalPages} Pages</p>
                </div>
              </div>

              <button
                onClick={processSavePdf}
                disabled={isProcessing || isCheckingLimit}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-600/20 w-full sm:w-auto justify-center"
              >
                <RefreshCw className={`w-4 h-4 ${(isProcessing || isCheckingLimit) ? 'animate-spin' : ''}`} />
                <span>{(isProcessing || isCheckingLimit) ? (loadingText || 'Processing...') : 'Export Edited PDF'}</span>
              </button>
            </div>

            {/* EDITING CONTROLS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* PAGE ROTATION TOOL */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                  <RotateCw className="w-4 h-4 text-indigo-400" />
                  <span>Rotate Page Controls</span>
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={rotateCurrentPage}
                    className="px-4 py-2.5 rounded-xl glass-card hover:bg-white/10 border border-white/10 text-xs text-white font-semibold flex items-center gap-2 transition-all flex-1 justify-center"
                  >
                    <RotateCw className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Rotate Current ({rotations[currentPage] || 0}°)</span>
                  </button>

                  <button
                    onClick={rotateAllPages}
                    className="px-4 py-2.5 rounded-xl glass-card hover:bg-white/10 border border-white/10 text-xs text-gray-300 font-semibold flex items-center gap-2 transition-all flex-1 justify-center"
                  >
                    <RotateCw className="w-3.5 h-3.5 text-purple-400" />
                    <span>Rotate All Pages</span>
                  </button>
                </div>
              </div>

              {/* WATERMARK / TEXT OVERLAY TOOL */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                  <Type className="w-4 h-4 text-indigo-400" />
                  <span>Text / Watermark Overlay</span>
                </label>
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder="e.g. CONFIDENTIAL / SAMPLE"
                  className="w-full px-3.5 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-all"
                />

                {/* ADVANCED TEXT STYLING */}
                {watermarkText.trim() && (
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div>
                      <span className="text-[10px] text-gray-400 block mb-1">Font Size</span>
                      <input 
                        type="number" 
                        min="12" 
                        max="100" 
                        value={textSize} 
                        onChange={(e) => setTextSize(Number(e.target.value))}
                        className="w-full px-2 py-1 rounded-lg bg-black/30 border border-white/10 text-xs text-white"
                      />
                    </div>

                    <div>
                      <span className="text-[10px] text-gray-400 block mb-1">Color</span>
                      <input 
                        type="color" 
                        value={textColor} 
                        onChange={(e) => setTextColor(e.target.value)}
                        className="w-full h-7 rounded-lg bg-black/30 border border-white/10 cursor-pointer"
                      />
                    </div>

                    <div>
                      <span className="text-[10px] text-gray-400 block mb-1">Opacity ({Math.round(textOpacity * 100)}%)</span>
                      <input 
                        type="range" 
                        min="0.1" 
                        max="1" 
                        step="0.1" 
                        value={textOpacity} 
                        onChange={(e) => setTextOpacity(Number(e.target.value))}
                        className="w-full accent-indigo-500"
                      />
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* SUCCESS DOWNLOAD CARD */}
          {editedPdfUrl && (
            <div className="glass-card p-6 border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">PDF Edited Successfully!</h4>
                  <p className="text-xs text-emerald-300">Your modified PDF document is ready for download.</p>
                </div>
              </div>

              <button
                onClick={downloadResult}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download Edited PDF</span>
              </button>
            </div>
          )}

          {/* PAGE PREVIEW CANVAS & NAVIGATION */}
          <div className="glass-card p-6 space-y-4">
            
            {/* CANVAS HEADER / PAGE NAVIGATION */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="text-xs font-bold text-gray-300 flex items-center gap-2">
                <Eye className="w-4 h-4 text-indigo-400" />
                <span>Page Preview ({currentPage} of {totalPages})</span>
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-lg glass-card hover:bg-white/10 text-gray-300 disabled:opacity-30 transition-all"
                  title="Previous Page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <span className="text-xs font-bold text-white px-2">
                  {currentPage} / {totalPages}
                </span>

                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-lg glass-card hover:bg-white/10 text-gray-300 disabled:opacity-30 transition-all"
                  title="Next Page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* CANVAS CENTER CONTAINER */}
            <div className="w-full min-h-[450px] bg-black/40 rounded-2xl border border-white/10 flex items-center justify-center p-4 overflow-auto">
              <canvas ref={canvasRef} className="max-w-full rounded shadow-2xl border border-white/5" />
            </div>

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