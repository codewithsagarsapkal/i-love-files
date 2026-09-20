'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import JSZip from 'jszip';
import { 
  Upload, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, Zap, CheckCircle,
  FileText, Shield, Clock, Layers, HelpCircle, ChevronDown, FileCheck
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 🔴 ADSENSE SLOT IDs
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false; // Live hone par true kar dein

interface PagesFileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  status: 'idle' | 'processing' | 'done' | 'error';
  errorMessage?: string;
  convertedPdfUrl?: string;
  convertedBlob?: Blob;
}

export default function PagesToPdfConverterClient() {
  const [files, setFiles] = useState<PagesFileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // File Selection Handler
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const selectedFiles = Array.from(e.target.files).filter(
      (file) => file.name.endsWith('.pages') || file.type.includes('pages')
    );

    if (selectedFiles.length === 0) {
      alert('Please select valid Apple Pages (.pages) files.');
      return;
    }

    const newItems: PagesFileItem[] = selectedFiles.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      name: file.name,
      size: file.size,
      status: 'idle',
    }));

    setFiles((prev) => [...prev, ...newItems]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Convert Core Logic using JSZip
  const processSinglePagesFile = async (item: PagesFileItem): Promise<PagesFileItem> => {
    try {
      const zip = await JSZip.loadAsync(item.file);

      // Apple Pages zip archive path structure lookup
      let pdfFile = zip.file('QuickLook/Preview.pdf') || zip.file('Preview/Preview.pdf');

      if (!pdfFile) {
        const pdfKeys = Object.keys(zip.files).filter((k) => k.toLowerCase().endsWith('.pdf'));
        if (pdfKeys.length > 0) {
          pdfFile = zip.file(pdfKeys[0]);
        }
      }

      if (!pdfFile) {
        throw new Error('No PDF preview found in this .pages file.');
      }

      const pdfArrayBuffer = await pdfFile.async('arraybuffer');
      const blob = new Blob([pdfArrayBuffer], { type: 'application/pdf' });
      const convertedPdfUrl = URL.createObjectURL(blob);

      return {
        ...item,
        status: 'done',
        convertedPdfUrl,
        convertedBlob: blob,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Conversion failed.';
      return {
        ...item,
        status: 'error',
        errorMessage: message,
      };
    }
  };

  // Batch Convert Handler
  const handleProcessFiles = async () => {
    if (files.length === 0 || isProcessing) return;

    setIsProcessing(true);
    setLoadingText('Extracting PDF from .pages files...');

    const updatedFiles: PagesFileItem[] = [];

    for (const item of files) {
      if (item.status === 'done' && item.convertedPdfUrl) {
        updatedFiles.push(item);
      } else {
        const result = await processSinglePagesFile(item);
        updatedFiles.push(result);
      }
    }

    setFiles(updatedFiles);
    setIsProcessing(false);
    setLoadingText('');
  };

  // Remove Single File
  const removeFile = (id: string) => {
    setFiles((prev) => {
      const filtered = prev.filter((item) => item.id !== id);
      const removed = prev.find((item) => item.id === id);
      if (removed?.convertedPdfUrl) URL.revokeObjectURL(removed.convertedPdfUrl);
      return filtered;
    });
  };

  // Clear All Files
  const clearAll = () => {
    files.forEach((item) => {
      if (item.convertedPdfUrl) URL.revokeObjectURL(item.convertedPdfUrl);
    });
    setFiles([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Download Converted PDF
  const downloadPdf = (item: PagesFileItem) => {
    if (!item.convertedPdfUrl) return;
    const a = document.createElement('a');
    a.href = item.convertedPdfUrl;
    a.download = item.name.replace(/\.pages$/i, '') + '.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Format Helper
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const faqs = [
    {
      q: 'How do I convert Apple Pages to PDF without a Mac?',
      a: 'You can use ILoveFiles Pages to PDF converter on any Windows, Android, Linux, or PC device. Simply drop your .pages file above, and our browser engine will extract and convert it to PDF instantly.',
    },
    {
      q: 'Is it safe to convert private Pages documents here?',
      a: '100% Safe. All conversion logic runs locally inside your web browser using client-side JavaScript. Your confidential files are never uploaded to any server or cloud database.',
    },
    {
      q: 'Is this tool completely free with no file limits?',
      a: 'Yes, it is completely free with no restrictions, subscriptions, watermarks, or daily conversion limits.',
    },
    {
      q: 'Can I batch convert multiple .pages files at once?',
      a: 'Yes! You can select multiple Apple Pages files together and convert them all to PDF in a single click.',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-gray-900 dark:text-gray-100">
      
      {/* 1. HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link 
            href="/" 
            className="p-2.5 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 text-gray-700 dark:text-gray-300 transition-all shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <span>Pages to PDF Converter</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Convert Apple Pages (.pages) documents to PDF online for free on <span className="text-violet-600 dark:text-violet-400 font-semibold">ILoveFiles</span>.
            </p>
          </div>
        </div>

        {files.length > 0 && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* 2. DROPZONE SECTION */}
      {files.length === 0 ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white dark:bg-white/[0.02] border-2 border-dashed border-violet-500/30 hover:border-violet-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-violet-50 dark:hover:bg-violet-950/10 group flex flex-col items-center justify-center gap-4 shadow-sm min-h-[260px]"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept=".pages"
            multiple
            className="hidden" 
          />
          
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <FileText className="w-8 h-8 shrink-0" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop .pages Files</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Fast, secure & browser-side file processing</p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free & Secure browser processing — No server uploads</span>
          </div>
        </div>
      ) : (
        /* 3. CONTROLS BAR */
        <div className="space-y-6">
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-base font-bold text-gray-900 dark:text-white">{files.length} Pages Document{files.length > 1 ? 's' : ''} Loaded</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Click Convert Now to generate PDF files</p>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 transition-all border border-gray-200 dark:border-white/10 flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Add More</span>
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileSelect} 
                  accept=".pages"
                  multiple
                  className="hidden" 
                />

                <button
                  onClick={handleProcessFiles}
                  disabled={isProcessing}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20"
                >
                  <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>{isProcessing ? (loadingText || 'Converting...') : 'Convert to PDF'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* AD SLOT 1 */}
          {SHOW_ADS && (
            <div className="w-full flex flex-col items-center justify-center">
              <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
                Advertisement
              </div>
              <AdBanner
                key="pages-action-horizontal-ad"
                slotId={AD_SLOTS.ACTION_BANNER}
                className="w-full h-[90px] sm:h-[120px]"
                format="horizontal"
              />
            </div>
          )}

          {/* FILE LIST GRID */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Selected Documents ({files.length})
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {files.map((item) => (
                <div 
                  key={item.id}
                  className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-4 rounded-2xl relative group hover:border-violet-500/50 transition-all flex flex-col justify-between shadow-sm space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-xs text-gray-900 dark:text-white truncate" title={item.name}>
                          {item.name}
                        </p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                          {formatFileSize(item.size)}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => removeFile(item.id)}
                      className="p-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 transition-all border border-red-500/20 shrink-0"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Conversion Status / Action */}
                  <div className="pt-2 border-t border-gray-100 dark:border-white/5 flex items-center justify-between">
                    {item.status === 'idle' && (
                      <span className="text-[11px] text-gray-500 dark:text-gray-400">Ready to convert</span>
                    )}

                    {item.status === 'processing' && (
                      <span className="text-[11px] text-violet-600 dark:text-violet-400 flex items-center gap-1 font-semibold">
                        <RefreshCw className="w-3 h-3 animate-spin" /> Extracting PDF...
                      </span>
                    )}

                    {item.status === 'done' && (
                      <>
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Converted
                        </span>
                        <button
                          onClick={() => downloadPdf(item)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 transition-all shadow-sm"
                        >
                          <Download className="w-3.5 h-3.5" /> Download
                        </button>
                      </>
                    )}

                    {item.status === 'error' && (
                      <span className="text-[11px] text-red-500 font-medium">
                        {item.errorMessage || 'Failed'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* AD SLOT 2 */}
      {SHOW_ADS && (
        <div className="w-full flex flex-col items-center justify-center my-6">
          <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
            Advertisement
          </div>
          <AdBanner
            key="pages-middle-horizontal-ad"
            slotId={AD_SLOTS.MIDDLE_BANNER}
            className="w-full h-[90px] sm:h-[120px]"
            format="horizontal"
          />
        </div>
      )}

      {/* 5. SEO & INFORMATIONAL CONTENT SECTION */}
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-12">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Convert <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">Apple Pages to PDF</span> Online
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Easily view and convert Apple iWork Pages (.pages) files into standard PDF documents on Windows, Android, Linux, or PC without needing a Mac or installing software.
          </p>
        </div>

        {/* 4 FEATURE CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Private & Browser-based</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Your files are unzipped and converted client-side inside your browser. Zero cloud server uploads.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Instant Conversion</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              No long queues or waiting times. Files process instantly in milliseconds.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Preserves Formatting</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Extracts high-resolution embedded PDF layers ensuring fonts, layouts, and graphics remain intact.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Works Everywhere</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Open Apple Pages files on Windows, Chromebook, Linux, or Android effortlessly.
            </p>
          </div>
        </div>

        {/* FAQ ACCORDION */}
        <div className="space-y-8 max-w-4xl mx-auto pt-4">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Questions & Answers</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Frequently Asked Questions
            </h3>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <details 
                key={idx} 
                className="group p-4.5 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/40 transition-all [&_summary::-webkit-details-marker]:hidden cursor-pointer shadow-sm"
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