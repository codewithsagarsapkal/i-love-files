'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, ArrowLeft, Sparkles, 
  Zap, CheckCircle, Shield, Clock, Layers, HelpCircle, ChevronDown, FileText, FileType
} from 'lucide-react';
import JSZip from 'jszip';
import AdBanner from '@/components/AdBanner';

// 🔴 APNI ADSENSE SLOT IDs YAHA ADD KAREIN (Jab Approval Mil Jaye)
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

// Toggle for Ads Visibility
const SHOW_ADS = false; // Live hone par true kar dein

interface WordFileItem {
  id: string;
  file: File;
  name: string;
  originalSize: number;
  pdfBlob?: Blob;
  pdfUrl?: string;
  isLoading: boolean;
}

export default function WordToPdfConverterClient() {
  const [files, setFiles] = useState<WordFileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const selectedFiles = Array.from(e.target.files).filter((f) =>
      f.name.endsWith('.doc') || 
      f.name.endsWith('.docx') || 
      f.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      f.type === 'application/msword'
    );

    if (selectedFiles.length === 0) {
      alert('Please upload valid Word documents (.doc or .docx).');
      return;
    }

    const newItems: WordFileItem[] = selectedFiles.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      name: file.name,
      originalSize: file.size,
      isLoading: false,
    }));

    setFiles((prev) => [...prev, ...newItems]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const filtered = prev.filter((item) => item.id !== id);
      const removedItem = prev.find((item) => item.id === id);
      if (removedItem?.pdfUrl) URL.revokeObjectURL(removedItem.pdfUrl);
      return filtered;
    });
  };

  const clearAll = () => {
    files.forEach((item) => {
      if (item.pdfUrl) URL.revokeObjectURL(item.pdfUrl);
    });
    setFiles([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

const convertFileToPdf = async (file: File): Promise<{ blob: Blob; url: string }> => {
    const formData = new FormData();
    formData.append('file', file);

    // Hostinger wala API URL yahan dalein
    const response = await fetch('https://ilovefiles-backend.onrender.com/convert', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Conversion failed.');
    }

    const pdfBlob = await response.blob();
    const pdfUrl = URL.createObjectURL(pdfBlob);

    return { blob: pdfBlob, url: pdfUrl };
  };

  const handleConvertAll = async () => {
    if (files.length === 0 || isProcessing) return;

    setIsProcessing(true);
    setLoadingText('Converting Word documents to PDF...');

    const updatedItems = [...files];

    for (let i = 0; i < updatedItems.length; i++) {
      const item = updatedItems[i];
      setLoadingText(`Converting ${i + 1} of ${updatedItems.length}: ${item.name}`);

      await new Promise((res) => setTimeout(res, 50));

      try {
        const result = await convertFileToPdf(item.file);
        updatedItems[i] = {
          ...item,
          pdfBlob: result.blob,
          pdfUrl: result.url,
        };
      } catch (err) {
        console.error(`Error converting ${item.name}`, err);
      }
    }

    setFiles(updatedItems);
    setIsProcessing(false);
    setLoadingText('');
  };

  const downloadSingle = (item: WordFileItem) => {
    if (!item.pdfUrl) return;
    const baseName = item.name.substring(0, item.name.lastIndexOf('.')) || item.name;
    const a = document.createElement('a');
    a.href = item.pdfUrl;
    a.download = `${baseName}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadAllZip = async () => {
    const readyItems = files.filter((item) => item.pdfBlob);
    if (readyItems.length === 0) return;

    setLoadingText('Generating ZIP archive...');
    setIsProcessing(true);

    const zip = new JSZip();
    readyItems.forEach((item, index) => {
      const baseName = item.name.substring(0, item.name.lastIndexOf('.')) || `document_${index + 1}`;
      zip.file(`${baseName}.pdf`, item.pdfBlob!);
    });

    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ilovefiles_Converted_PDFs.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setIsProcessing(false);
    setLoadingText('');
  };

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
              <span>Word to PDF Converter</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Convert DOC and DOCX documents to PDF format instantly online on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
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

      {/* 2. DROPZONE */}
      {files.length === 0 ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white dark:bg-white/[0.02] border-2 border-dashed border-violet-500/30 hover:border-violet-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-violet-50 dark:hover:bg-violet-950/10 group flex flex-col items-center justify-center gap-4 shadow-sm min-h-[260px]"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            multiple 
            accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" 
            className="hidden" 
          />
          
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <FileText className="w-8 h-8 shrink-0" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop Word Files</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Supports DOC and DOCX files for bulk PDF conversion</p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>Free · No sign-up · Files deleted right after conversion</span>
          </div>
        </div>
      ) : (
        /* CONTROLS & PREVIEW BAR */
        <div className="space-y-6">
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-white/5">
              
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                  <FileType className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">{files.length} Word {files.length === 1 ? 'File' : 'Files'} Selected</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Ready for instant browser-side conversion</p>
                </div>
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
                  multiple 
                  accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" 
                  className="hidden" 
                />

                <button
                  onClick={handleConvertAll}
                  disabled={isProcessing}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20"
                >
                  <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>{isProcessing ? (loadingText || 'Processing...') : 'Convert to PDF'}</span>
                </button>

                {files.some(f => f.pdfUrl) && (
                  <button
                    onClick={downloadAllZip}
                    disabled={isProcessing}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download All ZIP</span>
                  </button>
                )}
              </div>
            </div>

            <div className="pt-1">
              {files.some(f => f.pdfUrl) ? (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" /> Documents converted to PDF successfully!
                </p>
              ) : (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Click "Convert to PDF" to generate printable PDF files.
                </p>
              )}
            </div>
          </div>

          {/* AD SLOT 1: BELOW TOOL CONTROLS */}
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

          {/* LOADING STATE */}
          {isProcessing && (
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 text-center text-gray-700 dark:text-gray-300 rounded-2xl space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-violet-600 dark:text-violet-400" />
              <p className="text-xs font-semibold">{loadingText}</p>
            </div>
          )}

          {/* FILE PREVIEW GRID */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              Uploaded Documents ({files.length})
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {files.map((item) => (
                <div 
                  key={item.id}
                  className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-3 rounded-2xl relative group hover:border-violet-500/50 transition-all space-y-2 flex flex-col justify-between shadow-sm"
                >
                  <button
                    onClick={() => removeFile(item.id)}
                    className="absolute top-2 right-2 p-1 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-600 dark:text-red-400 transition-all border border-red-500/30 z-10"
                    title="Remove"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>

                  <div className="w-full aspect-square rounded-xl bg-gray-100 dark:bg-black/40 overflow-hidden border border-gray-200 dark:border-white/10 flex flex-col items-center justify-center p-3 text-center space-y-2 relative">
                    <FileText className="w-10 h-10 text-violet-600 dark:text-violet-400 shrink-0" />
                    <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                      {item.name.endsWith('.docx') ? 'DOCX' : 'DOC'}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <p className="font-semibold text-gray-900 dark:text-white truncate" title={item.name}>{item.name}</p>
                    <div className="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400">
                      <span>Size: {formatSize(item.originalSize)}</span>
                    </div>
                  </div>

                  {item.pdfUrl && (
                    <button
                      onClick={() => downloadSingle(item)}
                      className="w-full py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* AD SLOT 2: MIDDLE CONTENT HORIZONTAL AD */}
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

      {/* 3. SEO & INFORMATIONAL CONTENT SECTION */}
        <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-16">
          
          {/* Main Heading & Intro */}
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Free <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">Word to PDF Converter Online</span>
            </h2>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Need to convert Word documents into universally accessible PDF files for official submissions, academic portfolios, or professional print? <strong className="text-gray-900 dark:text-white">ILoveFiles Word to PDF Converter</strong> allows you to turn DOC and DOCX files into high-quality PDFs seamlessly without installing external software or heavy office suites.
            </p>
          </div>

          {/* Core Feature Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Deleted after conversion</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Your document is sent over HTTPS to our conversion server and deleted as soon as the PDF is sent back. We don&apos;t keep copies.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Zap className="w-6 h-6 text-amber-500" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Bulk Word Processing</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Select multiple DOCX files at once, convert them instantly, and download all generated PDF documents efficiently.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Layout & Text Fidelity</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Converted with LibreOffice, so fonts, tables, images, headers and page breaks stay where they are in Word.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Zero Daily Limits</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                No account, no watermark and no daily limit.
              </p>
            </div>
          </div>

          {/* Detailed Guide / How to Use Section */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-8 rounded-3xl shadow-sm space-y-6">
            <div className="text-center space-y-2 max-w-4xl mx-auto">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
                How to Convert Word to PDF Online in 3 Simple Steps
              </h3>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
                Follow this quick, easy guide to transform your Microsoft Word files into clean PDF documents within seconds using ilovefiles.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
              <div className="p-5 rounded-2xl bg-gray-50 dark:bg-black/30 border border-gray-100 dark:border-white/5 space-y-3">
                <div className="w-8 h-8 rounded-xl bg-violet-600 text-white font-bold flex items-center justify-center text-sm shadow-md">1</div>
                <h4 className="font-bold text-gray-900 dark:text-white text-base">Upload Your Word File</h4>
                <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                  Drag and drop your .doc or .docx files into the conversion box or click browse to choose documents directly from your device storage.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-gray-50 dark:bg-black/30 border border-gray-100 dark:border-white/5 space-y-3">
                <div className="w-8 h-8 rounded-xl bg-violet-600 text-white font-bold flex items-center justify-center text-sm shadow-md">2</div>
                <h4 className="font-bold text-gray-900 dark:text-white text-base">Automatic Instant Render</h4>
                <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                  Press Convert. Your file is converted on our server with LibreOffice. The first conversion can take up to a minute if the server was idle.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-gray-50 dark:bg-black/30 border border-gray-100 dark:border-white/5 space-y-3">
                <div className="w-8 h-8 rounded-xl bg-violet-600 text-white font-bold flex items-center justify-center text-sm shadow-md">3</div>
                <h4 className="font-bold text-gray-900 dark:text-white text-base">Download Final PDF</h4>
                <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                  Preview your converted file and click the download button to save your high-resolution PDF document instantly.
                </p>
              </div>
            </div>
          </div>

          {/* Use Cases Section */}
          <div className="space-y-6">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
                Who Benefits from the Word to PDF Utility?
              </h3>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
                Designed for everyday professionals, students, and digital creators requiring fast and accurate file conversions.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
                <h4 className="text-base font-bold text-gray-900 dark:text-white">Students & Scholars</h4>
                <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                  Convert essays, research papers, and thesis files from Word format into strict PDF submission guidelines required by universities.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
                <h4 className="text-base font-bold text-gray-900 dark:text-white">Software Developers</h4>
                <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                  Quickly transform software documentation, API references, and project specifications into uneditable read-only format.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
                <h4 className="text-base font-bold text-gray-900 dark:text-white">Finance Teams</h4>
                <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                  Lock financial proposals, business contracts, and billing invoices into secure standard layout files before sharing with clients.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
                <h4 className="text-base font-bold text-gray-900 dark:text-white">HR & Accountants</h4>
                <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                  Publish corporate resumes, employment agreements, and salary statement reports uniformly across varied platforms.
                </p>
              </div>
            </div>
          </div>

          {/* Technical Specifications & Supported Formats Table */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-8 rounded-3xl shadow-sm space-y-6">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
                Technical Specifications & Formats Matrix
              </h3>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
                Review comprehensive details regarding compatibility, encryption standards, and file format parameters.
              </p>
            </div>

            <div className="overflow-x-auto pt-2">
              <table className="w-full text-left border-collapse text-[15px]">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-white/10 text-gray-900 dark:text-white font-bold">
                    <th className="py-3 px-4">Parameter</th>
                    <th className="py-3 px-4">Specification Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-white/5 text-gray-600 dark:text-gray-400 font-normal">
                  <tr>
                    <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">Supported Input Formats</td>
                    <td className="py-3 px-4">.doc and .docx</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">Output File Format</td>
                    <td className="py-3 px-4">Standard ISO-compliant .pdf document</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">Where it is processed</td>
                    <td className="py-3 px-4">On our conversion server (LibreOffice)</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">Privacy</td>
                    <td className="py-3 px-4">Sent over HTTPS, deleted right after the PDF is returned</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white">Fonts</td>
                    <td className="py-3 px-4">Common Microsoft fonts are installed. A rare custom font may be replaced by a similar one.</td>
                  </tr>
                </tbody>
              </table>
            </div>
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
              <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">
                Everything you need to know about converting Word files to PDF on ILoveFiles.
              </p>
            </div>

            <div className="space-y-4">
              {[
                {
                  q: "How do I convert a Word document to PDF for free?",
                  a: "Add your .doc or .docx file in the box above, press Convert, and download the PDF when it is ready. It is free and needs no account."
                },
                {
                  q: "Is my document uploaded anywhere?",
                  a: "Yes, to our own conversion server, because an accurate Word-to-PDF conversion needs LibreOffice, which cannot run in a browser. The file travels over HTTPS and is deleted as soon as the PDF has been sent back. We do not store, read or share it."
                },
                {
                  q: "Do I need to install software or register an account?",
                  a: "No installation or account sign-up is required. ILoveFiles runs directly inside modern web browsers across Windows, Mac, Linux, Android, and iOS devices."
                },
                {
                  q: "Will my original document formatting and fonts change?",
                  a: "In most documents, no. Layout, tables, images and page breaks are kept. If your document uses an unusual custom font that is not installed on our server, a similar font is used instead."
                },
                {
                  q: "Can I convert multiple Word documents in bulk?",
                  a: "Yes. Add several files and they are converted one after another. You can download them together as a ZIP."
                },
                {
                  q: "Is there any restriction on daily file conversions?",
                  a: "There are no restrictions, paywalls, or daily caps. You can convert unlimited Word files to PDF completely free of charge."
                },
                {
                  q: "What is the difference between DOC and DOCX file compatibility?",
                  a: "Both legacy .doc and modern XML-based .docx formats are fully supported by our converter tool for seamless multi-version compatibility."
                },
                {
                  q: "Can I use this tool on mobile phones and tablets?",
                  a: "Yes! ILoveFiles is fully responsive, allowing you to convert documents directly from Safari or Chrome on iPhones, iPads, and Android smartphones."
                },
                {
                  q: "Why is the first conversion slow?",
                  a: "The conversion server sleeps when nobody has used it for a while. The first request wakes it up, which can take up to a minute. After that, conversions usually take a few seconds."
                },
                {
                  q: "Does iLoveFiles keep copies of my files?",
                  a: "No. The uploaded document and the generated PDF are deleted from the server as soon as the download has been sent."
                }
              ].map((faq, idx) => (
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