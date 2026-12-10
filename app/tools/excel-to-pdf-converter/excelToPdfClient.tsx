'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, ArrowLeft, Sparkles, 
  Zap, CheckCircle, Shield, Clock, Layers, HelpCircle, ChevronDown, 
  FileSpreadsheet, Sliders, Eye, Loader2
} from 'lucide-react';
import * as XLSX from 'xlsx-js-style';
import JSZip from 'jszip';
import AdBanner from '@/components/AdBanner';

// 🔴 AD SLOTS FOR THIS TOOL
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false; // Production live karne par true karein

// 🔴 Backend Render URL
const BACKEND_CONVERT_URL = 'https://ilovefiles-backend.onrender.com/convert';

interface ProcessedPdfResult {
  blob: Blob;
  fileName: string;
}

interface ExcelFileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  workbook?: XLSX.WorkBook;
  sheetNames: string[];
  selectedSheet: string;
  convertedPdf?: ProcessedPdfResult;
}

export default function ExcelToPdfClient() {
  const [files, setFiles] = useState<ExcelFileItem[]>([]);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('landscape');
  const [pageSize, setPageSize] = useState<'a4' | 'letter' | 'a3'>('a4');
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('');
  const [previewData, setPreviewData] = useState<{ rawRows: string[][]; sheet: XLSX.WorkSheet | null }>({
    rawRows: [],
    sheet: null
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const selectedFiles = Array.from(e.target.files);
    const validItems: ExcelFileItem[] = [];

    for (const file of selectedFiles) {
      try {
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: 'array', cellStyles: true });
        
        validItems.push({
          id: Math.random().toString(36).substring(2, 9),
          file,
          name: file.name,
          size: file.size,
          workbook,
          sheetNames: workbook.SheetNames,
          selectedSheet: 'all'
        });
      } catch (err) {
        console.error(`Error parsing Excel file ${file.name}`, err);
      }
    }

    if (validItems.length > 0) {
      setFiles((prev) => [...prev, ...validItems]);
      updatePreview(validItems[0]);
    }

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const updatePreview = (item: ExcelFileItem) => {
    if (!item.workbook) return;
    const targetSheetName = item.selectedSheet === 'all' ? item.sheetNames[0] : item.selectedSheet;
    const sheet = item.workbook.Sheets[targetSheetName];
    if (sheet) {
      const json: string[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });
      setPreviewData({ rawRows: json.slice(0, 10), sheet });
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const filtered = prev.filter((item) => item.id !== id);
      if (filtered.length > 0) updatePreview(filtered[0]);
      else setPreviewData({ rawRows: [], sheet: null });
      return filtered;
    });
  };

  const clearAll = () => {
    setFiles([]);
    setPreviewData({ rawRows: [], sheet: null });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Render Backend Server Call for High-Quality LibreOffice Conversion
  const convertExcelToPdfServer = async (item: ExcelFileItem): Promise<Blob> => {
    const formData = new FormData();
    formData.append('file', item.file);

    const response = await fetch(BACKEND_CONVERT_URL, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.statusText}`);
    }

    return await response.blob();
  };

  // Global Convert All with Loading & Progress Animation
  const handleConvertAll = async () => {
    if (files.length === 0 || isProcessing) return;

    setIsProcessing(true);
    setProcessingProgress(10);
    setLoadingText('Connecting to LibreOffice conversion server...');

    try {
      const updatedFiles: ExcelFileItem[] = [];
      const total = files.length;

      for (let i = 0; i < total; i++) {
        const item = files[i];
        setLoadingText(`Converting (${i + 1}/${total}): ${item.name} with LibreOffice...`);
        setProcessingProgress(Math.round(((i + 0.3) / total) * 100));

        const blob = await convertExcelToPdfServer(item);
        const baseName = item.name.substring(0, item.name.lastIndexOf('.')) || item.name;

        updatedFiles.push({
          ...item,
          convertedPdf: { blob, fileName: `${baseName}.pdf` }
        });

        setProcessingProgress(Math.round(((i + 1) / total) * 100));
      }

      setFiles(updatedFiles);
      setLoadingText('Conversion complete! High-quality PDF ready.');
      await new Promise(res => setTimeout(res, 300));
    } catch (err) {
      console.error("Conversion error", err);
      alert('Conversion failed. Please verify that the backend server is running.');
    } finally {
      setIsProcessing(false);
      setProcessingProgress(0);
      setLoadingText('');
    }
  };

  // Download Single PDF
  const downloadSinglePdf = (item: ExcelFileItem) => {
    if (!item.convertedPdf) return;
    const url = URL.createObjectURL(item.convertedPdf.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = item.convertedPdf.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Download All as ZIP
  const handleDownloadAllZip = async () => {
    if (files.length === 0 || isProcessing) return;

    setIsProcessing(true);
    setProcessingProgress(20);
    setLoadingText('Compressing converted PDFs into ZIP...');

    try {
      const zip = new JSZip();

      for (let idx = 0; idx < files.length; idx++) {
        const item = files[idx];
        let pdfBlob = item.convertedPdf?.blob;
        if (!pdfBlob) {
          pdfBlob = await convertExcelToPdfServer(item);
        }
        const baseName = item.name.substring(0, item.name.lastIndexOf('.')) || `excel_file_${idx + 1}`;
        zip.file(`${baseName}.pdf`, pdfBlob);
      }

      setProcessingProgress(70);
      const content = await zip.generateAsync({ type: 'blob' });
      setProcessingProgress(100);

      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ilovefiles_Converted_PDFs.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("ZIP download error", err);
    } finally {
      setIsProcessing(false);
      setProcessingProgress(0);
      setLoadingText('');
    }
  };

  const faqs = [
    {
      q: "How to convert Excel spreadsheets to PDF with exact colors and formatting?",
      a: "Upload your XLS, XLSX, or CSV spreadsheets into ILoveFiles Excel to PDF Converter. Our server engine processes your sheets using LibreOffice to retain exact fonts, table styling, cell background fills, and multi-page layouts."
    },
    {
      q: "Are my confidential financial Excel files safe?",
      a: "Yes, 100%! Files are temporarily processed for conversion and immediately deleted from the server upon download."
    },
    {
      q: "Can I convert multiple workbook sheets into a single PDF document?",
      a: "Yes! LibreOffice automatically compiles all active sheets into a single structured multi-page PDF."
    },
    {
      q: "Is there any limit on how many Excel files I can convert?",
      a: "No! This tool is completely free with no usage caps, watermarks, or registration requirements."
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
              <span>Excel to PDF Converter Online</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Convert XLS, XLSX, and CSV spreadsheets to high-quality PDF documents instantly on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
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
            multiple
            accept=".xlsx, .xls, .csv" 
            className="hidden" 
          />
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <FileSpreadsheet className="w-8 h-8 shrink-0" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop Excel Spreadsheets</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Supports .XLSX, .XLS, and .CSV files with full cell colors</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>High-Fidelity LibreOffice Engine — Professional Formatting</span>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* CONTROL SETTINGS BAR */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-5">
            <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">{files.length} Excel File(s) Loaded</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Ready for automated server conversion</p>
                </div>
              </div>

              {/* OPTIONS TOGGLES */}
              <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
                <div className="flex items-center bg-gray-100 dark:bg-black/40 rounded-xl p-1 border border-gray-200 dark:border-white/10 text-xs">
                  <button
                    onClick={() => setOrientation('landscape')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all ${orientation === 'landscape' ? 'bg-violet-600 text-white shadow' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                  >
                    Landscape (Wide)
                  </button>
                  <button
                    onClick={() => setOrientation('portrait')}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all ${orientation === 'portrait' ? 'bg-violet-600 text-white shadow' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}
                  >
                    Portrait
                  </button>
                </div>

                <div className="flex items-center bg-gray-100 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-xl px-3 py-1.5 text-xs text-gray-700 dark:text-gray-300">
                  <span className="text-gray-500 dark:text-gray-400 mr-2">Page Size:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(e.target.value as any)}
                    className="bg-transparent text-gray-900 dark:text-white font-semibold focus:outline-none cursor-pointer"
                  >
                    <option value="a4" className="bg-white dark:bg-gray-900">A4</option>
                    <option value="letter" className="bg-white dark:bg-gray-900">Letter</option>
                    <option value="a3" className="bg-white dark:bg-gray-900">A3 (Extra Wide)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4" /> Ready to generate pixel-perfect PDFs with original colors!
              </p>

              {/* TOP ACTION BUTTONS */}
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 transition-all border border-gray-200 dark:border-white/10 flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Add More Files</span>
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileSelect} 
                  multiple
                  accept=".xlsx, .xls, .csv" 
                  className="hidden" 
                />

                {/* MAIN CONVERT TO PDF BUTTON */}
                <button
                  onClick={handleConvertAll}
                  disabled={isProcessing}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20"
                >
                  {isProcessing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>Convert to PDF</span>
                </button>

                {files.some(f => f.convertedPdf) && (
                  <button
                    onClick={handleDownloadAllZip}
                    disabled={isProcessing}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download All (ZIP)</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* ANIMATED CONVERSION PROGRESS BAR */}
          {isProcessing && (
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl space-y-3 shadow-sm animate-pulse">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-2 text-violet-600 dark:text-violet-400">
                  <Loader2 className="w-4 h-4 animate-spin text-violet-500" />
                  <span>{loadingText}</span>
                </span>
                <span className="text-gray-500 dark:text-gray-400">{processingProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-white/10 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-violet-600 to-pink-600 transition-all duration-300 rounded-full"
                  style={{ width: `${processingProgress}%` }}
                />
              </div>
            </div>
          )}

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

          {/* FILES & LIVE SHEET PREVIEW GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* File List */}
            <div className="space-y-3 lg:col-span-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Uploaded Spreadsheets ({files.length})
              </h3>
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {files.map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => updatePreview(item)}
                    className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-4 rounded-2xl relative hover:border-violet-500/50 transition-all space-y-3 cursor-pointer shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                          <FileSpreadsheet className="w-5 h-5" />
                        </div>
                        <div className="truncate">
                          <p className="text-xs font-bold text-gray-900 dark:text-white truncate" title={item.name}>{item.name}</p>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">{formatSize(item.size)}</p>
                        </div>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); removeFile(item.id); }}
                        className="p-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Sheet Selection Dropdown */}
                    {item.sheetNames.length > 1 && (
                      <div className="flex items-center gap-2 text-xs" onClick={(e) => e.stopPropagation()}>
                        <span className="text-gray-500">Sheet:</span>
                        <select
                          value={item.selectedSheet}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFiles(prev => prev.map(f => f.id === item.id ? { ...f, selectedSheet: val, convertedPdf: undefined } : f));
                            updatePreview({ ...item, selectedSheet: val });
                          }}
                          className="bg-gray-100 dark:bg-black/40 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-lg px-2 py-1 font-semibold text-xs focus:outline-none"
                        >
                          <option value="all">All Sheets ({item.sheetNames.length})</option>
                          {item.sheetNames.map((s, idx) => (
                            <option key={idx} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* DOWNLOAD BUTTON (ONLY VISIBLE ONCE CONVERTED) */}
                    {item.convertedPdf && (
                      <div className="pt-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => downloadSinglePdf(item)}
                          className="w-full py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download PDF</span>
                        </button>
                      </div>
                    )}

                  </div>
                ))}
              </div>
            </div>

            {/* Live Data Table Preview */}
            <div className="space-y-3 lg:col-span-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-violet-500" />
                <span>Live Data Preview (First 10 Rows)</span>
              </h3>
              <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-4 rounded-2xl min-h-[250px] overflow-x-auto shadow-sm">
                {previewData.rawRows && previewData.rawRows.length > 0 ? (
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white font-bold">
                        {previewData.rawRows[0]?.map((col, idx) => (
                          <th key={idx} className="p-2 border border-gray-200 dark:border-white/10 text-left truncate max-w-[120px]">{col || `Col ${idx + 1}`}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {previewData.rawRows.slice(1).map((row, rIdx) => (
                        <tr key={rIdx} className="border-b border-gray-100 dark:border-white/5 hover:bg-violet-500/5">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="p-2 border border-gray-200/50 dark:border-white/5 text-gray-700 dark:text-gray-300 truncate max-w-[120px]">
                              {cell ?? ''}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="h-48 flex items-center justify-center text-xs text-gray-400">
                    Select a spreadsheet to preview content
                  </div>
                )}
              </div>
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

      {/* 3. ABOUT THIS TOOL */}
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-16">

        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Convert Excel spreadsheets to <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">PDF</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Turn .xlsx, .xls and .csv files into PDFs you can email, print or upload to a portal. The conversion is done with LibreOffice, so cell colours, borders, merged cells and number formats look the way they do in Excel.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Deleted after conversion</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Your file is sent over HTTPS to our conversion server and deleted as soon as the PDF is sent back. We don&apos;t keep copies.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Keeps your formatting</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Fonts, fills, borders and merged cells are kept. Each sheet is fitted onto its own page so wide tables are not cut off.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Several files at once</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Add more than one spreadsheet and convert them in one go, then download each PDF separately.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Free, no sign-up</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              No account and no watermark on the PDF.
            </p>
          </div>
        </div>

        <div className="space-y-6 max-w-6xl mx-auto">
          <div className="text-center space-y-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              How to convert Excel to PDF
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-lg">1</div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Add your spreadsheet</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Drop an .xlsx, .xls or .csv file into the box above, or click it to pick a file from your computer or phone.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-lg">2</div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Check the preview</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                The preview shows the first rows of each sheet so you can confirm it is the right file before converting.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-lg">3</div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Convert and download</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Press Convert. When it finishes, a Download button appears next to each file.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 max-w-6xl mx-auto">
          <div className="text-center space-y-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Good to know
            </h3>
          </div>

          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-gray-200 dark:divide-white/5 text-[15px] text-gray-600 dark:text-gray-400">
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">Input files</td>
                    <td className="p-4">.xlsx, .xls and .csv</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">Output</td>
                    <td className="p-4">One PDF per spreadsheet, each sheet on its own page</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">Where it is processed</td>
                    <td className="p-4">On our conversion server (LibreOffice). Files are deleted right after conversion.</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">First conversion</td>
                    <td className="p-4">If the server has been idle it can take up to a minute to start. Later conversions are quicker.</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">Formulas and macros</td>
                    <td className="p-4">The PDF shows the calculated values. Macros are not run.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-8 max-w-4xl mx-auto pt-4">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>FAQ</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Frequently asked questions
            </h3>
          </div>

          <div className="space-y-4">
            {[
              {
                q: "Is my spreadsheet uploaded anywhere?",
                a: "Yes, to our own conversion server, because a faithful Excel-to-PDF conversion needs LibreOffice, which cannot run inside a browser. The file travels over HTTPS and is deleted as soon as the PDF has been sent back to you. We do not store, read or share it."
              },
              {
                q: "Why does my wide sheet appear smaller in the PDF?",
                a: "Each sheet is fitted onto a single page so no columns are cut off. For very wide sheets this makes the text smaller. If you need it larger, set a print area or split the sheet in Excel before converting."
              },
              {
                q: "Can I convert a CSV file?",
                a: "Yes. CSV files have no formatting, so the PDF will be a plain table."
              },
              {
                q: "Will charts and images be included?",
                a: "Charts and pictures that are placed on the sheet are included in the PDF."
              },
              {
                q: "Why is the first conversion slow?",
                a: "The conversion server sleeps when nobody has used it for a while. The first request wakes it up, which can take up to a minute. After that, conversions usually take a few seconds."
              },
              {
                q: "Is it free?",
                a: "Yes. There is no account, no watermark and no daily limit."
              }
            ].map((faq, idx) => (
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