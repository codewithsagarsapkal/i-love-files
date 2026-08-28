'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, Archive, 
  ArrowLeft, Sparkles, FileText, Zap, Image as ImageIcon, CheckCircle, Shield, Layers, HelpCircle, FileCheck
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

interface RenderedPage {
  pageNumber: number;
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
}

type ImageFormat = 'png' | 'jpeg';
type RenderScale = 1 | 2 | 3;

export default function PdfToImageClient() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [format, setFormat] = useState<ImageFormat>('jpeg');
  const [scale, setScale] = useState<RenderScale>(2);
  const [renderedPages, setRenderedPages] = useState<RenderedPage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  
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

  // Dynamic Loader for PDF.js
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

  // Select PDF File
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];

    if (file.type !== 'application/pdf') {
      alert('Please upload a valid PDF file.');
      return;
    }

    setPdfFile(file);
    setRenderedPages([]);

    try {
      const pdfjsLib = await loadPdfJs();
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      setTotalPages(pdfDoc.numPages);
    } catch (error) {
      alert('Could not read PDF. Make sure it is valid and unencrypted.');
    }
  };

  // Render All PDF Pages into Images
  const convertPdfToImages = async () => {
    if (!pdfFile || isProcessing || isCheckingLimit) return;

    setIsCheckingLimit(true);
    const canProceed = await checkAndConsumeLimit(totalPages || 1);
    if (!canProceed) {
      setIsCheckingLimit(false);
      return;
    }
    setIsCheckingLimit(false);

    setIsProcessing(true);
    setRenderedPages([]);

    try {
      const pdfjsLib = await loadPdfJs();
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const pagesArray: RenderedPage[] = [];

      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        if (context) {
          await page.render({ canvasContext: context, viewport }).promise;
        }

        const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, 0.92);

        const blob = await (await fetch(dataUrl)).blob();

        pagesArray.push({
          pageNumber: i,
          dataUrl,
          blob,
          width: viewport.width,
          height: viewport.height,
        });
      }

      setRenderedPages(pagesArray);
    } catch (error) {
      console.error(error);
      alert('Failed to convert PDF pages to images.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Download Single Page Image
  const downloadSinglePage = (page: RenderedPage) => {
    const ext = format === 'png' ? 'png' : 'jpg';
    const baseName = pdfFile?.name.replace(/\.[^/.]+$/, "") || 'document';
    const filename = `${baseName}_Page_${page.pageNumber}.${ext}`;

    const a = document.createElement('a');
    a.href = page.dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Download All Images as ZIP
  const downloadAllAsZip = async () => {
    if (renderedPages.length === 0) return;

    setIsZipping(true);

    try {
      const JSZip = await loadJSZip();
      const zip = new JSZip();
      const ext = format === 'png' ? 'png' : 'jpg';
      const baseName = pdfFile?.name.replace(/\.[^/.]+$/, "") || 'document';

      renderedPages.forEach((page) => {
        const filename = `${baseName}_Page_${page.pageNumber}.${ext}`;
        zip.file(filename, page.blob);
      });

      const content = await zip.generateAsync({ type: 'blob' });
      const zipUrl = URL.createObjectURL(content);

      const a = document.createElement('a');
      a.href = zipUrl;
      a.download = `${baseName}_Images.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(zipUrl);
    } catch (error) {
      alert('Failed to create ZIP package.');
    } finally {
      setIsZipping(false);
    }
  };

  const clearAll = () => {
    setPdfFile(null);
    setTotalPages(0);
    setRenderedPages([]);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 relative">
      
      {/* TOOL HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>PDF to Image Converter</span>
              <Sparkles className="w-5 h-5 text-amber-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Extract PDF pages and convert them into high-resolution JPG or PNG images instantly.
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
          className="glass-card border-2 border-dashed border-amber-500/30 hover:border-amber-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-amber-950/10 group space-y-4"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept="application/pdf" 
            className="hidden" 
          />
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto text-amber-400 group-hover:scale-110 transition-transform">
            <ImageIcon className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select or Drag & Drop PDF File</h3>
            <p className="text-xs text-gray-400">Choose a PDF document to turn into high quality images</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>100% Free & Secure client-side PDF rendering</span>
          </div>
        </div>
      ) : (
        /* CONTROLS & WORKSPACE */
        <div className="space-y-6">
          
          <div className="glass-card p-6 space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white truncate max-w-[200px] sm:max-w-[350px]">
                    {pdfFile.name}
                  </h3>
                  <p className="text-xs text-gray-400">
                    {formatSize(pdfFile.size)} • <strong className="text-amber-300">{totalPages} Pages</strong>
                  </p>
                </div>
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-xl glass-card hover:bg-white/10 text-xs font-semibold text-gray-300 transition-all border border-white/10"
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-300">Image Format</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['jpeg', 'png'] as ImageFormat[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFormat(f)}
                      className={`py-2 px-4 rounded-xl border text-xs font-bold uppercase transition-all ${
                        format === f
                          ? 'bg-amber-600 border-amber-500 text-white shadow-lg shadow-amber-600/20'
                          : 'glass-card border-white/10 text-gray-400 hover:text-white'
                      }`}
                    >
                      {f === 'jpeg' ? 'JPG' : 'PNG'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-300">Resolution / Quality</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: '1x (Standard)', val: 1 },
                    { label: '2x (HD)', val: 2 },
                    { label: '3x (Ultra)', val: 3 },
                  ].map((item) => (
                    <button
                      key={item.val}
                      onClick={() => setScale(item.val as RenderScale)}
                      className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all ${
                        scale === item.val
                          ? 'bg-amber-600 border-amber-500 text-white shadow-lg shadow-amber-600/20'
                          : 'glass-card border-white/10 text-gray-400 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs text-gray-400">
                Ready to extract {totalPages} pages as {format.toUpperCase()} images.
              </span>

              <button
                onClick={convertPdfToImages}
                disabled={isProcessing || isCheckingLimit}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-amber-600/20"
              >
                <RefreshCw className={`w-4 h-4 ${(isProcessing || isCheckingLimit) ? 'animate-spin' : ''}`} />
                <span>{(isProcessing || isCheckingLimit) ? 'Processing...' : 'Convert PDF to Images'}</span>
              </button>
            </div>
          </div>

          {renderedPages.length > 0 && (
            <div className="space-y-4">
              <div className="glass-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border border-amber-500/30">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm font-bold text-white">
                    Successfully Converted {renderedPages.length} Pages!
                  </span>
                </div>

                <button
                  onClick={downloadAllAsZip}
                  disabled={isZipping}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                >
                  <Archive className={`w-4 h-4 ${isZipping ? 'animate-bounce' : ''}`} />
                  <span>{isZipping ? 'Zipping Images...' : 'Download All as ZIP'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {renderedPages.map((p) => (
                  <div key={p.pageNumber} className="glass-card p-3 rounded-xl border border-white/10 space-y-3">
                    <div className="flex items-center justify-between text-xs text-gray-300 font-semibold border-b border-white/10 pb-2">
                      <span>Page {p.pageNumber}</span>
                      <span className="text-[10px] text-amber-400 font-bold uppercase">{format}</span>
                    </div>

                    <div className="w-full h-48 bg-black/40 rounded-lg overflow-hidden flex items-center justify-center p-1 border border-white/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={p.dataUrl} 
                        alt={`Page ${p.pageNumber}`} 
                        className="max-h-full max-w-full object-contain shadow-md rounded"
                      />
                    </div>

                    <button
                      onClick={() => downloadSinglePage(p)}
                      className="w-full py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20 text-xs font-bold transition-all flex items-center justify-center gap-2"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Image</span>
                    </button>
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

      {/* GAP & SEO CONTENT SECTION BELOW THE TOOL (mt-50 and max-w-6xl) */}
      <div className="mt-50 pt-16 border-t border-white/10 space-y-12 max-w-6xl mx-auto">
        
        {/* SEO HERO SECTION */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Fast & Free <span className="text-amber-400">PDF to Image Converter Online</span>
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            Need to convert PDF to image high quality without downloading software? Our free PDF to image converter online allows you to extract PDF to image formats like JPG and PNG instantly. Whether you want to perform a PDF scan to image extraction or change PDF to image files for social media and presentations, we offer ultra-fast browser rendering with zero quality loss.
          </p>
        </div>

        {/* HOW TO CONVERT STEPS */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            How to Convert PDF to Image Free in 3 Simple Steps
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-base">
                1
              </div>
              <h4 className="text-base font-bold text-white">Upload Your PDF File</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click to choose or drag & drop your document into the PDF convert to image tool.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold text-base">
                2
              </div>
              <h4 className="text-base font-bold text-white">Select Format & Quality</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Pick JPG or PNG and select up to 3x Ultra HD resolution to resize PDF to image preferences.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-base">
                3
              </div>
              <h4 className="text-base font-bold text-white">Download Images or ZIP</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click Convert PDF to Image free and download individual pages or extract all as a ZIP archive.
              </p>
            </div>
          </div>
        </div>

        {/* FEATURE HIGHLIGHTS & KEYWORD COMPARISON */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-white text-center">
            Why Choose Our Tool over iLovePDF, 11zon, or Pi7 PDF to Image?
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Shield className="w-6 h-6 text-amber-400" />
              <h4 className="text-sm font-bold text-white">100% Private & Local</h4>
              <p className="text-xs text-gray-400">
                Unlike pi7 pdf to image or ilovepdf pdf to image tools that upload files to clouds, our PDF change to image processing is 100% client-side.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Zap className="w-6 h-6 text-yellow-400" />
              <h4 className="text-sm font-bold text-white">Ultra High Resolution</h4>
              <p className="text-xs text-gray-400">
                Get PDF to image high quality output with crisp typography and vibrant colors up to 300 DPI equivalent.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Layers className="w-6 h-6 text-orange-400" />
              <h4 className="text-sm font-bold text-white">Batch ZIP Extraction</h4>
              <p className="text-xs text-gray-400">
                Easily combine PDF to image pages into a single compressed ZIP file for instant offline storage.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <FileCheck className="w-6 h-6 text-emerald-400" />
              <h4 className="text-sm font-bold text-white">Supports All PDF Scans</h4>
              <p className="text-xs text-gray-400">
                Perform seamless PDF scan to image conversion for receipts, contracts, books, and presentation slides.
              </p>
            </div>
          </div>
        </div>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <div className="glass-card p-8 rounded-2xl border border-white/10 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-amber-400" />
            <span>Frequently Asked Questions (FAQs)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-300">
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How to convert PDF to image online free?</h4>
              <p className="text-gray-400 leading-relaxed">
                Simply select your file in our PDF to image converter online, choose JPG or PNG, set your preferred quality scale, and click convert. No registration or credit card needed.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Can I extract high quality images from a scanned PDF?</h4>
              <p className="text-gray-400 leading-relaxed">
                Yes! Our engine supports PDF scan to image extraction with high quality rendering options up to 3x resolution for super crisp output.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Is this better than iLovePDF pdf to image, 11zon, or pi7 pdf to image?</h4>
              <p className="text-gray-400 leading-relaxed">
                Unlike iLovePDF to image or 11zon / pi7 tools that require file uploads, I Love Files converts your document locally in your web browser. This means faster processing and complete security.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Is there a limit on how many times I can change PDF to image?</h4>
              <p className="text-gray-400 leading-relaxed">
                You can convert PDF to image free multiple times every day. You can also download each page individually or combine all converted pages into a single ZIP file.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}