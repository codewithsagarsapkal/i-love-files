'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Upload, Download, RefreshCw, Trash2, ArrowLeft, Sparkles, 
  Zap, CheckCircle, Shield, Clock, Layers, HelpCircle, ChevronDown, 
  FileSpreadsheet, Sliders, Eye, Loader2
} from 'lucide-react';
import * as XLSX from 'xlsx-js-style';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import JSZip from 'jszip';
import AdBanner from '@/components/AdBanner';

// 🔴 AD SLOTS FOR THIS TOOL
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false; // Production live karne par true karein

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
        // Preserving cell styles & colors from worksheet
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

  // Convert Hex / RGB color string to RGB Array
  const parseHexOrColor = (colorStr: string): [number, number, number] | null => {
    if (!colorStr) return null;
    let cleanHex = colorStr.replace('#', '');
    if (cleanHex.length === 8) cleanHex = cleanHex.substring(2); // Strip Alpha channel if present
    if (cleanHex.length === 6) {
      const r = parseInt(cleanHex.substring(0, 2), 16);
      const g = parseInt(cleanHex.substring(2, 4), 16);
      const b = parseInt(cleanHex.substring(4, 6), 16);
      if (!isNaN(r) && !isNaN(g) && !isNaN(b)) return [r, g, b];
    }
    return null;
  };

  // Fixed Conversion Function
const convertExcelToPdfBlob = (item: ExcelFileItem): Blob => {
  if (!item.workbook) throw new Error('Workbook missing');

  const doc = new jsPDF({
    orientation: orientation,
    unit: 'pt',
    format: pageSize
  });

  const sheetsToConvert = item.selectedSheet === 'all' 
    ? item.sheetNames 
    : [item.selectedSheet];

  let isFirstPage = true;

  sheetsToConvert.forEach((sheetName) => {
    const worksheet = item.workbook!.Sheets[sheetName];
    if (!worksheet) return;

    // defval: '' se blank cells undefined nahi honge
    const rawData: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

    if (rawData && rawData.length > 0) {
      if (!isFirstPage) {
        doc.addPage();
      }
      isFirstPage = false;

      const head = rawData[0] ? [rawData[0].map(cell => String(cell ?? ''))] : [];
      const body = rawData.slice(1).map(row => row.map(cell => String(cell ?? '')));

      autoTable(doc, {
        head: head,
        body: body,
        startY: 40,
        margin: { top: 45, right: 25, bottom: 30, left: 25 },
        theme: 'grid',
        horizontalPageBreak: true, // Wide tables ko auto break karega
        styles: { 
          fontSize: 8, 
          cellPadding: 4, 
          overflow: 'linebreak',
          textColor: [30, 41, 59],
          lineColor: [226, 232, 240]
        },
        headStyles: { 
          fillColor: [241, 245, 249], 
          textColor: [15, 23, 42], 
          fontStyle: 'bold' 
        },
        // Har page par Header Re-draw hoga
        didDrawPage: (data) => {
          doc.setFontSize(10);
          doc.setTextColor(71, 85, 105);
          doc.text(`Sheet: ${sheetName}`, 25, 25);
        },
        didParseCell: (data) => {
          const rowIdx = data.row.index + (data.section === 'body' ? 1 : 0);
          const colIdx = data.column.index;
          const cellAddress = XLSX.utils.encode_cell({ r: rowIdx, c: colIdx });
          const cell = worksheet[cellAddress];

          if (cell && cell.s) {
            // Background fill extraction
            if (cell.s.fill && cell.s.fill.fgColor) {
              const fg = cell.s.fill.fgColor;
              const rgb = fg.rgb ? parseHexOrColor(fg.rgb) : null;
              if (rgb) data.cell.styles.fillColor = rgb;
            }

            // Font color extraction
            if (cell.s.font && cell.s.font.color) {
              const fontColor = cell.s.font.color;
              const rgb = fontColor.rgb ? parseHexOrColor(fontColor.rgb) : null;
              if (rgb) data.cell.styles.textColor = rgb;
            }

            // Font weight
            if (cell.s.font && cell.s.font.bold) {
              data.cell.styles.fontStyle = 'bold';
            }
          }
        }
      });
    }
  });

  return doc.output('blob');
};

  // Global Convert All with Loading & Progress Animation
  const handleConvertAll = async () => {
    if (files.length === 0 || isProcessing) return;

    setIsProcessing(true);
    setProcessingProgress(10);
    setLoadingText('Parsing Excel sheets & colors...');

    await new Promise(res => setTimeout(res, 200));

    try {
      const updatedFiles: ExcelFileItem[] = [];
      const total = files.length;

      for (let i = 0; i < total; i++) {
        const item = files[i];
        setLoadingText(`Converting (${i + 1}/${total}): ${item.name}`);
        setProcessingProgress(Math.round(((i + 0.5) / total) * 100));
        
        await new Promise(res => setTimeout(res, 150)); // Animation delay

        const blob = convertExcelToPdfBlob(item);
        const baseName = item.name.substring(0, item.name.lastIndexOf('.')) || item.name;

        updatedFiles.push({
          ...item,
          convertedPdf: { blob, fileName: `${baseName}.pdf` }
        });

        setProcessingProgress(Math.round(((i + 1) / total) * 100));
      }

      setFiles(updatedFiles);
      setLoadingText('Conversion complete! Ready to download.');
      await new Promise(res => setTimeout(res, 300));
    } catch (err) {
      console.error("Conversion error", err);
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

      files.forEach((item, idx) => {
        let pdfBlob = item.convertedPdf?.blob;
        if (!pdfBlob) {
          pdfBlob = convertExcelToPdfBlob(item);
        }
        const baseName = item.name.substring(0, item.name.lastIndexOf('.')) || `excel_file_${idx + 1}`;
        zip.file(`${baseName}.pdf`, pdfBlob);
      });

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
      a: "Upload your XLS, XLSX, or CSV spreadsheets into ILoveFiles Excel to PDF Converter. Our smart renderer automatically extracts original sheet header colors, cell background fills, and font styling directly into your PDF document."
    },
    {
      q: "Are my confidential financial Excel files safe?",
      a: "Yes, 100%! All conversions are executed locally inside your browser RAM. Your files are never uploaded or stored on any server."
    },
    {
      q: "Can I convert multiple workbook sheets into a single PDF document?",
      a: "Yes! You can choose to convert all workbook sheets into a single multi-page PDF document or select specific individual sheets from the dropdown."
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
            <span>100% Free & Secure browser processing — No uploads needed</span>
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
                  <p className="text-xs text-gray-500 dark:text-gray-400">Customize PDF orientation and document format</p>
                </div>
              </div>

              {/* OPTIONS TOGGLES */}
              <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
                {/* Orientation Toggle */}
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

                {/* Page Size Select */}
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
                <span>Live PDF Output Preview (First 10 Rows)</span>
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

      {/* 3. SEO & INFORMATIONAL CONTENT SECTION */}
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-16">
        
        {/* Main Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Free Online <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">PDF to Excel Converter</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Effortlessly transform PDF documents, financial statements, bank invoices, and data sheets into clean Microsoft Excel spreadsheets (<strong className="text-gray-900 dark:text-white">.xlsx</strong>) or CSV files. <strong className="text-gray-900 dark:text-white">ILoveFiles Smart PDF to Excel Converter</strong> utilizes lightning-fast local browser algorithms to extract tables with high precision without compromising your personal data security.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Secure & Private</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Processed directly inside your browser memory. No sensitive balance sheets or invoices are uploaded to external servers.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Instant Table Extraction</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Smart grid recognition logic isolates rows and columns in seconds with high data accuracy.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Batch PDF Conversion</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Upload multiple PDF documents simultaneously and batch-export them into structured spreadsheets.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Unlimited Usage</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              No registration, account sign-up, subscription fees, or hidden document conversion limits.
            </p>
          </div>
        </div>

        {/* SECTION 1: HOW TO USE */}
        <div className="space-y-6 max-w-6xl mx-auto">
          <div className="text-center space-y-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              How to Convert PDF to Excel Online (Step-by-Step Guide)
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Follow these simple steps to transform any static PDF table or report into an editable spreadsheet within seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-lg">
                1
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Upload Your PDF File</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Drag and drop your PDF documents into the conversion box or click "Select or Drag & Drop" to browse files from your computer or smartphone storage.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-lg">
                2
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Choose Extraction Settings</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Select your preferred output format (.XLSX for Excel workbooks or .CSV for comma-delimited data) and toggle table-only extraction if required.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-lg">
                3
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Convert & Download</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click "Convert to Excel Now" to process your files instantly. Once processing completes, download your ready spreadsheets with a single click.
              </p>
            </div>
          </div>
        </div>

        {/* SECTION 2: WHO IS THIS TOOL FOR (USE CASES) */}
        <div className="space-y-6 max-w-6xl mx-auto">
          <div className="text-center space-y-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Who Can Benefit From PDF to Excel Conversion?
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Our conversion utility is tailored to empower professionals across various industries to handle tabular data seamlessly.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <h4 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-violet-600"></span>
                <span>Finance Teams & Accountants</span>
              </h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Quickly parse bank statements, balance sheets, tax logs, and audit reports received in locked PDF formats into structured Excel rows for calculations and financial modeling.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <h4 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-pink-600"></span>
                <span>Software Developers & Data Analysts</span>
              </h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Extract raw datasets embedded inside research reports, API documentation tables, or technical summaries into CSV format for data ingestion and database seeding.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <h4 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span>Students & Academic Researchers</span>
              </h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Convert statistical survey outputs, census charts, and institutional research papers into spreadsheets to formulate charts, graphs, and thesis calculations easily.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <h4 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Business Owners & Managers</span>
              </h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Migrate vendor invoices, product price catalogs, and inventory shipping lists from PDF format into operational inventory management spreadsheets without manual typing.
              </p>
            </div>
          </div>
        </div>

        {/* SECTION 3: SUPPORTED FORMATS & TECHNICAL SPECS TABLE */}
        <div className="space-y-6 max-w-6xl mx-auto">
          <div className="text-center space-y-2">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Supported Formats & Technical Specifications
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Review our compatibility metrics and technical file handling capabilities below.
            </p>
          </div>

          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[0.02]">
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">Parameter</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">Specification Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-white/5 text-[15px] text-gray-600 dark:text-gray-400">
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">Input File Types</td>
                    <td className="p-4">Standard PDF documents (.pdf), scanned text PDFs, digital reports</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">Output Spreadsheet Formats</td>
                    <td className="p-4">Microsoft Excel (.xlsx) and Comma Separated Values (.csv)</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">Processing Environment</td>
                    <td className="p-4">Client-side browser engine (RAM & WebAssembly powered)</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">File Size Limitation</td>
                    <td className="p-4">No hard limits; handles multi-page corporate financial PDFs smoothly</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-gray-900 dark:text-white">Data Privacy & Retention</td>
                    <td className="p-4">Zero server uploads; files are deleted immediately after session close</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* SECTION 4: IN-DEPTH FAQ (10 QUESTIONS WITH SCHEMA FORMATTING) */}
        <div className="space-y-8 max-w-4xl mx-auto pt-4">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Expert Answers</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Frequently Asked Questions (FAQs)
            </h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Everything you need to know about our free online PDF to Excel conversion utility.
            </p>
          </div>

          <div className="space-y-4">
            {[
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
              },
              {
                q: "Do I need to install any software or browser extensions?",
                a: "No installation is required. ILoveFiles is a 100% web-based utility that operates seamlessly on Google Chrome, Safari, Firefox, and Microsoft Edge."
              },
              {
                q: "Is this PDF to Excel conversion tool completely free to use?",
                a: "Yes, our tool is completely free with no hidden fees, subscriptions, trial periods, or mandatory user registration requirements."
              },
              {
                q: "What is the maximum file size limit for uploads?",
                a: "There are no rigid restrictions. However, performance depends on your device's browser memory when processing exceptionally large multi-hundred-page documents."
              },
              {
                q: "Can I extract data from scanned image-based PDF files?",
                a: "Our standard parser targets digital structured PDFs. For image-only scanned PDFs, OCR text recognition is recommended before tabular data extraction."
              },
              {
                q: "How do I switch between .xlsx and .csv output formats?",
                a: "You can easily select your preferred output format using the toggle controls available right above the conversion button before executing the task."
              },
              {
                q: "Why is browser-based conversion better for privacy?",
                a: "Since files never leave your computer or travel over the internet to a third-party server, there is zero risk of data interception, leakages, or unauthorized third-party archiving."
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