'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  FileSpreadsheet, Upload, Download, RefreshCw, Trash2, ArrowLeft, Sparkles, 
  Zap, Shield, Clock, Layers, HelpCircle, ChevronDown, FileText, Check, AlertCircle
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 1. REAL CONVERSION LIBRARIES
import * as XLSX from 'xlsx';
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker for client-side browser processing
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

// AD SLOTS FOR PDF TO EXCEL CONVERTER TOOL
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false; // Live production par true karein

interface PDFFile {
  id: string;
  file: File;
  name: string;
  size: string;
  status: 'idle' | 'processing' | 'completed' | 'error';
  sheetsCount?: number;
  workbook?: XLSX.WorkBook;
  errorMessage?: string;
}

export default function PDFtoEXCELConverterClient() {
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isConverted, setIsConverted] = useState(false);
  const [extractTablesOnly, setExtractTablesOnly] = useState(true);
  const [outputFormat, setOutputFormat] = useState<'xlsx' | 'csv'>('xlsx');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    const selectedFiles = Array.from(e.target.files);
    const pdfFiles = selectedFiles.filter(f => f.type === 'application/pdf' || f.name.endsWith('.pdf'));

    const newFiles: PDFFile[] = pdfFiles.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      name: file.name,
      size: formatFileSize(file.size),
      status: 'idle',
    }));

    setFiles((prev) => [...prev, ...newFiles]);
    setIsConverted(false);
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((item) => item.id !== id));
    if (files.length <= 1) {
      setIsConverted(false);
    }
  };

  const clearAll = () => {
    setFiles([]);
    setIsConverted(false);
    setIsProcessing(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // REAL PDF TO EXCEL CONVERSION LOGIC
  const extractPdfToWorkbook = async (file: File): Promise<{ workbook: XLSX.WorkBook; sheetsCount: number }> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const workbook = XLSX.utils.book_new();

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      // Extract text items with X, Y coordinates
      const items = textContent.items
        // @ts-ignore
        .map((item: any) => ({
          text: item.str,
          x: item.transform[4],
          y: item.transform[5],
        }))
        .filter((item) => item.text.trim().length > 0);

      // Group text items into rows based on vertical (Y) coordinate tolerance
      const Y_TOLERANCE = 4;
      const rows: { y: number; items: { x: number; text: string }[] }[] = [];

      // Sort items top-to-bottom
      items.sort((a, b) => b.y - a.y);

      items.forEach((item) => {
        const existingRow = rows.find((r) => Math.abs(r.y - item.y) <= Y_TOLERANCE);
        if (existingRow) {
          existingRow.items.push(item);
        } else {
          rows.push({ y: item.y, items: [item] });
        }
      });

      // Sort row columns left-to-right (X) & build 2D array
      let tableData: string[][] = rows.map((r) => {
        r.items.sort((a, b) => a.x - b.x);
        return r.items.map((i) => i.text.trim());
      });

      // If "Detect Tables Only" is enabled, filter out single-item non-tabular lines
      if (extractTablesOnly) {
        tableData = tableData.filter((row) => row.length > 1);
      }

      if (tableData.length === 0) {
        tableData = [["No tabular data extracted from this page"]];
      }

      // Convert 2D array to Worksheet
      const worksheet = XLSX.utils.aoa_to_sheet(tableData);
      XLSX.utils.book_append_sheet(workbook, worksheet, `Page ${pageNum}`);
    }

    return { workbook, sheetsCount: pdf.numPages };
  };

  const handleConvert = async () => {
    if (files.length === 0) return;
    
    setIsProcessing(true);
    
    for (let i = 0; i < files.length; i++) {
      const currentFile = files[i];
      
      setFiles((prev) =>
        prev.map((f) => (f.id === currentFile.id ? { ...f, status: 'processing' } : f))
      );

      try {
        const { workbook, sheetsCount } = await extractPdfToWorkbook(currentFile.file);
        
        setFiles((prev) =>
          prev.map((f) =>
            f.id === currentFile.id
              ? { ...f, status: 'completed', sheetsCount, workbook }
              : f
          )
        );
      } catch (error) {
        console.error('PDF Conversion Error:', error);
        setFiles((prev) =>
          prev.map((f) =>
            f.id === currentFile.id
              ? { ...f, status: 'error', errorMessage: 'Failed to extract table data' }
              : f
          )
        );
      }
    }

    setIsProcessing(false);
    setIsConverted(true);
  };

  // REAL SINGLE FILE DOWNLOAD HANDLER
  const handleSingleDownload = (fileId: string) => {
    const targetFile = files.find((f) => f.id === fileId);
    if (!targetFile || !targetFile.workbook) return;

    const baseName = targetFile.name.replace(/\.pdf$/i, '');

    if (outputFormat === 'csv') {
      const firstSheetName = targetFile.workbook.SheetNames[0];
      const firstSheet = targetFile.workbook.Sheets[firstSheetName];
      const csvData = XLSX.utils.sheet_to_csv(firstSheet);
      
      const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${baseName}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else {
      const excelBuffer = XLSX.write(targetFile.workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${baseName}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  // DOWNLOAD ALL FILES HANDLER
  const handleDownloadAll = () => {
    files.forEach((file) => {
      if (file.status === 'completed' && file.workbook) {
        handleSingleDownload(file.id);
      }
    });
  };

  const faqs = [
    {
      q: "How does the PDF to Excel converter work on ilovefiles?",
      a: "Our online tool automatically scans your uploaded PDF files, detects structured tables, data rows, and text alignment, and converts them into clean, editable Microsoft Excel (.xlsx) or CSV format directly in your browser."
    },
    {
      q: "Are my sensitive financial documents and data secure?",
      a: "Yes, 100%. All processing is executed locally inside your browser client memory. Your confidential PDF files and financial tables are never uploaded to any external server."
    },
    {
      q: "Will my original table formatting and columns be preserved?",
      a: "Yes, our algorithm attempts to extract tabular data with high precision, keeping columns, numbers, text formatting, and multiple sheet structures intact."
    },
    {
      q: "Can I convert multiple PDFs to Excel spreadsheets at once?",
      a: "Absolutely! You can upload multiple PDF documents and batch-convert them all in a single click."
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-gray-900 dark:text-gray-100">
      
      {/* 1. TOOL HEADER */}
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
              <span>PDF to Excel Converter</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Convert PDF documents to editable Excel (.xlsx) spreadsheets instantly on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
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

      {/* 2. DROPZONE OR CONTROL STATE */}
      {files.length === 0 ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white dark:bg-white/[0.02] border-2 border-dashed border-violet-500/30 hover:border-violet-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-violet-50 dark:hover:bg-violet-950/10 group flex flex-col items-center justify-center gap-4 shadow-sm min-h-[260px]"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept=".pdf,application/pdf"
            multiple 
            className="hidden" 
          />
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
            <FileSpreadsheet className="w-8 h-8 shrink-0" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop PDF Files</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Extract tables and text into editable Excel sheets (.xlsx / .csv)</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free & Secure browser processing — No server uploads</span>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* TOOL CONTROLS BAR */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-5">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-white/5">
              <div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white">Conversion Settings</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Customize output spreadsheet options</p>
              </div>

              <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
                {/* Format Picker */}
                <div className="flex items-center gap-2 bg-gray-100 dark:bg-white/5 p-1 rounded-xl border border-gray-200 dark:border-white/10 text-xs font-semibold">
                  <button
                    onClick={() => setOutputFormat('xlsx')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${outputFormat === 'xlsx' ? 'bg-white dark:bg-violet-600 text-gray-900 dark:text-white shadow-sm' : 'text-gray-600 dark:text-gray-400'}`}
                  >
                    .XLSX (Excel)
                  </button>
                  <button
                    onClick={() => setOutputFormat('csv')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${outputFormat === 'csv' ? 'bg-white dark:bg-violet-600 text-gray-900 dark:text-white shadow-sm' : 'text-gray-600 dark:text-gray-400'}`}
                  >
                    .CSV
                  </button>
                </div>

                {/* Table extraction mode toggle */}
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={extractTablesOnly}
                    onChange={(e) => setExtractTablesOnly(e.target.checked)}
                    className="w-4 h-4 rounded text-violet-600 focus:ring-violet-500 border-gray-300 dark:border-white/20 dark:bg-white/5"
                  />
                  <span>Detect Tables Only</span>
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-2"
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileSelect} 
                  accept=".pdf,application/pdf"
                  multiple 
                  className="hidden" 
                />
                <Upload className="w-4 h-4" />
                <span>Add More PDFs</span>
              </button>

              {!isConverted ? (
                <button
                  onClick={handleConvert}
                  disabled={isProcessing}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-bold text-sm shadow-lg shadow-violet-600/20 hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Extracting Tables...</span>
                    </>
                  ) : (
                    <>
                      <FileSpreadsheet className="w-4 h-4" />
                      <span>Convert to Excel Now</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={handleDownloadAll}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download All ({outputFormat.toUpperCase()})</span>
                </button>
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
                key="pdf-excel-action-horizontal-ad"
                slotId={AD_SLOTS.ACTION_BANNER}
                className="w-full h-[90px] sm:h-[120px]"
                format="horizontal"
              />
            </div>
          )}

          {/* FILE LIST AREA */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 px-1">
              Selected Documents ({files.length})
            </div>

            <div className="grid grid-cols-1 gap-3">
              {files.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 shadow-sm hover:border-violet-500/30 transition-all"
                >
                  <div className="flex items-center gap-3.5 overflow-hidden">
                    <div className="w-10 h-10 shrink-0 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="truncate">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{item.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{item.size}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {item.status === 'completed' && (
                      <div className="flex items-center gap-2">
                        <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                          <Check className="w-3.5 h-3.5" />
                          <span>Ready ({item.sheetsCount} Sheets)</span>
                        </span>
                        
                        {/* Single Excel Download Button */}
                        <button
                          onClick={() => handleSingleDownload(item.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold shadow-sm transition-all"
                          title="Download single file"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>
                      </div>
                    )}

                    {item.status === 'processing' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold">
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        <span>Converting...</span>
                      </span>
                    )}

                    {item.status === 'error' && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-xs font-semibold">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Error</span>
                      </span>
                    )}

                    <button
                      onClick={() => removeFile(item.id)}
                      className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-500/10 transition-all"
                      title="Remove File"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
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
            key="pdf-excel-middle-horizontal-ad"
            slotId={AD_SLOTS.MIDDLE_BANNER}
            className="w-full h-[90px] sm:h-[120px]"
            format="horizontal"
          />
        </div>
      )}

      {/* 3. SEO & INFORMATIONAL CONTENT SECTION */}
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-12">
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Free Online <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">PDF to Excel Converter</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Effortlessly transform PDF documents, statements, invoices, and data sheets into clean Microsoft Excel spreadsheets (.xlsx) or CSV files. Fast, precise, and completely browser-based.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Secure & Private</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Processed directly inside your browser. No files are uploaded to any server.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Instant Extraction</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Smart table recognition algorithm converts files in seconds.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Batch PDF Conversion</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Upload multiple PDF files and export them to Excel in one go.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Unlimited Usage</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              No registration, account sign-up, or file conversion limits.
            </p>
          </div>
        </div>

        {/* Accordion FAQ Section */}
        <div className="space-y-8 max-w-4xl mx-auto pt-4">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Got Questions?</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Frequently Asked Questions
            </h3>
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