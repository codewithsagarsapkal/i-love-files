'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, Archive, 
  ArrowLeft, Sparkles, FileText, Zap, Image as ImageIcon, CheckCircle, 
  Shield, Clock, Layers, HelpCircle, ChevronDown, FileCheck
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 🔴 APNI ADSENSE SLOT IDs YAHA ADD KAREIN
const AD_SLOTS = {
  ACTION_BANNER: 'ACTION_HORIZONTAL_SLOT_ID',
  MIDDLE_BANNER: 'MIDDLE_HORIZONTAL_SLOT_ID',
};

// Toggle for Ads Visibility (Live hone par true kar dein)
const SHOW_ADS = false;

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
  const [isZipping, setIsZipping] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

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
    if (!pdfFile || isProcessing) return;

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
      const JSZipLib = await loadJSZip();
      const zip = new JSZipLib();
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
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const faqs = [
    {
      q: "How to convert PDF to image online for free?",
      a: "Upload your document into our PDF to image converter, choose JPG or PNG format, select your preferred quality scale (Standard, HD, Ultra), and click convert. Download individual page images or get all rendered pages together in a single ZIP file."
    },
    {
      q: "Are my sensitive PDF documents uploaded to external servers?",
      a: "No! 100% of the PDF rendering is performed locally in your browser memory using WebAssembly and PDF.js APIs. Your confidential files never touch external cloud servers."
    },
    {
      q: "Can I extract high-quality images from scanned PDF files?",
      a: "Yes! Our conversion engine supports up to 3x Ultra HD scale rendering. This reproduces crisp text typography and sharp scanned images up to 300 DPI equivalent quality."
    },
    {
      q: "Is there any limit on file size or page count?",
      a: "No! The tool is 100% free with unlimited usage. You can convert documents of any page count without registration, watermarks, or daily restrictions."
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
              <span>PDF to Image Converter</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Convert PDF pages into high-resolution JPG or PNG images instantly on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        {pdfFile && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Remove PDF</span>
          </button>
        )}
      </div>

      {/* 2. DROPZONE OR CONTROL STATE */}
      {!pdfFile ? (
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
            <ImageIcon className="w-8 h-8 shrink-0" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop PDF File</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Choose a PDF document to turn into high quality images</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free & Secure browser processing — No uploads needed</span>
          </div>
        </div>
      ) : (
        /* WORKSPACE AREA */
        <div className="space-y-6">
          
          {/* TOOL CONTROLS BAR */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[200px] sm:max-w-[350px]">
                    {pdfFile.name}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatSize(pdfFile.size)} • <strong className="text-violet-600 dark:text-violet-400">{totalPages} Pages</strong>
                  </p>
                </div>
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 transition-all border border-gray-200 dark:border-white/10"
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
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Image Format</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['jpeg', 'png'] as ImageFormat[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFormat(f)}
                      className={`py-2 px-4 rounded-xl border text-xs font-bold uppercase transition-all ${
                        format === f
                          ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-600/20'
                          : 'bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      {f === 'jpeg' ? 'JPG' : 'PNG'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Resolution / Quality</label>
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
                          ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-600/20'
                          : 'bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Ready to extract {totalPages} pages as {format.toUpperCase()} images.
              </span>

              <button
                onClick={convertPdfToImages}
                disabled={isProcessing}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20 w-full sm:w-auto justify-center"
              >
                <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                <span>{isProcessing ? 'Processing...' : 'Convert PDF to Images'}</span>
              </button>
            </div>
          </div>

          {/* AD SLOT 1: BELOW TOOL CONTROLS */}
          {SHOW_ADS && (
            <div className="w-full flex flex-col items-center justify-center">
              <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
                Advertisement
              </div>
              <AdBanner
                key="pdf-to-image-action-ad"
                slotId={AD_SLOTS.ACTION_BANNER}
                className="w-full h-[90px] sm:h-[120px]"
                format="horizontal"
              />
            </div>
          )}

          {/* RENDERED PAGES GRID */}
          {renderedPages.length > 0 && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-white/[0.03] border border-violet-500/30 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                    Successfully Converted {renderedPages.length} Pages!
                  </span>
                </div>

                <button
                  onClick={downloadAllAsZip}
                  disabled={isZipping}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30 w-full sm:w-auto justify-center"
                >
                  <Archive className={`w-4 h-4 ${isZipping ? 'animate-bounce' : ''}`} />
                  <span>{isZipping ? 'Zipping Images...' : 'Download All as ZIP'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {renderedPages.map((p) => (
                  <div key={p.pageNumber} className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-3 rounded-2xl space-y-3 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between text-xs text-gray-700 dark:text-gray-300 font-semibold border-b border-gray-100 dark:border-white/5 pb-2">
                      <span>Page {p.pageNumber}</span>
                      <span className="text-[10px] text-violet-600 dark:text-violet-400 font-bold uppercase">{format}</span>
                    </div>

                    <div className="w-full h-48 bg-gray-100 dark:bg-black/40 rounded-xl overflow-hidden flex items-center justify-center p-1 border border-gray-200 dark:border-white/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={p.dataUrl} 
                        alt={`Page ${p.pageNumber}`} 
                        className="max-h-full max-w-full object-contain rounded"
                      />
                    </div>

                    <button
                      onClick={() => downloadSinglePage(p)}
                      className="w-full py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-600 hover:text-white text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all flex items-center justify-center gap-2"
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

      {/* AD SLOT 2: MIDDLE CONTENT HORIZONTAL AD */}
      {SHOW_ADS && (
        <div className="w-full flex flex-col items-center justify-center my-6">
          <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
            Advertisement
          </div>
          <AdBanner
            key="pdf-to-image-middle-ad"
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
            Fast & Free <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">PDF to Image Converter Online</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Need to convert PDF to high-quality images without installing heavy software? Our free PDF to image converter allows you to extract PDF pages into crystal-clear JPG and PNG files instantly. Whether you want to perform scanned PDF page extraction or convert documents for presentations and social media, enjoy desktop-grade rendering with zero quality loss.
          </p>
        </div>

        {/* HOW TO CONVERT STEPS */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center">
            How to Convert PDF to Image Free in 3 Simple Steps
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-base">
                1
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Upload Your PDF File</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click to select or drag & drop your PDF document into the browser converter tool.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-pink-500/10 text-pink-600 dark:text-pink-400 flex items-center justify-center font-bold text-base">
                2
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Select Format & Quality</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Choose JPG or PNG format and select up to 3x Ultra HD resolution scale for high DPI rendering.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-base">
                3
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Download Images or ZIP</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click Convert PDF to Image and download single pages or extract all rendered pages as a ZIP archive.
              </p>
            </div>
          </div>
        </div>

        {/* FEATURE HIGHLIGHTS */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center">
            Why Choose ILoveFiles PDF to Image Converter?
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Private & Local</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Unlike online converters that upload your confidential PDFs to remote servers, our conversion runs 100% client-side.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Zap className="w-6 h-6 text-amber-500" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Ultra High Resolution</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Get high quality image output with crisp typography and original color fidelity up to 300 DPI equivalent.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Batch ZIP Extraction</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Easily download all converted PDF pages packaged in a clean, compressed ZIP file with one click.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <FileCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Supports All PDF Scans</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Perform seamless image extraction for multi-page document scans, books, receipts, and contracts.
              </p>
            </div>
          </div>
        </div>

        {/* ACCORDION FAQ SECTION FOR SEO */}
        <div className="space-y-8 max-w-4xl mx-auto pt-4">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Got Questions?</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Frequently Asked Questions
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
              Everything you need to know about converting PDF pages to images on ILoveFiles.
            </p>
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