'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  FileText, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, Zap, Shield, 
  Clock, HelpCircle, FileCheck, UploadCloud, ChevronDown, Layers
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 🔴 AD SLOTS FOR THIS TOOL
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false; // Live production par true karein

interface WordFileItem {
  id: string;
  file: File;
  name: string;
  size: number;
}

export default function WordToPdfConverterClient() {
  const [wordFile, setWordFile] = useState<WordFileItem | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [convertedPdfUrl, setConvertedPdfUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Format File Size
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Dynamic Loader for Mammoth JS (Word HTML Parser)
  const loadMammoth = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).mammoth) return resolve((window as any).mammoth);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js';
      script.onload = () => resolve((window as any).mammoth);
      script.onerror = () => reject(new Error('Failed to load Word parser engine.'));
      document.body.appendChild(script);
    });
  };

  // Dynamic Loader for html2pdf (High Fidelity Canvas PDF Renderer)
  const loadHtml2Pdf = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).html2pdf) return resolve((window as any).html2pdf);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      script.onload = () => resolve((window as any).html2pdf);
      script.onerror = () => reject(new Error('Failed to load PDF rendering engine.'));
      document.body.appendChild(script);
    });
  };

  // File Select Handler
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const selected = e.target.files[0];
    const validExtensions = ['.doc', '.docx'];
    const fileName = selected.name.toLowerCase();
    const isValid = validExtensions.some(ext => fileName.endsWith(ext));

    if (!isValid) {
      alert('Please upload a valid Word document (.doc or .docx file).');
      return;
    }

    setConvertedPdfUrl(null);
    setWordFile({
      id: Math.random().toString(36).substring(2, 9),
      file: selected,
      name: selected.name,
      size: selected.size
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Remove File
  const removeFile = () => {
    setWordFile(null);
    setConvertedPdfUrl(null);
  };

  // Process Conversion Engine
  const processConversion = async () => {
    if (!wordFile) {
      alert('Please select a Word doc to convert.');
      return;
    }

    if (isProcessing) return;

    setIsProcessing(true);
    setLoadingText('Parsing Word document layout...');
    setConvertedPdfUrl(null);

    let tempDiv: HTMLDivElement | null = null;

    try {
      const mammoth = await loadMammoth();
      const html2pdf = await loadHtml2Pdf();

      const arrayBuffer = await wordFile.file.arrayBuffer();

      setLoadingText('Extracting Word formatting, tables & text...');
      const result = await mammoth.convertToHtml({ arrayBuffer });
      const htmlContent = result.value;

      if (!htmlContent || htmlContent.trim() === '') {
        alert('Could not extract text or formatting from this file. Please make sure it is a valid .docx file.');
        setIsProcessing(false);
        return;
      }

      // Create hidden DOM container with A4 dimensions & styled typography
      tempDiv = document.createElement('div');
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.top = '-9999px';
      tempDiv.style.width = '794px'; // Standard A4 Width at 96 DPI
      tempDiv.style.padding = '40px 50px';
      tempDiv.style.background = '#ffffff';
      tempDiv.style.color = '#111827';
      tempDiv.style.fontFamily = 'Arial, sans-serif';
      tempDiv.style.fontSize = '14px';
      tempDiv.style.lineHeight = '1.6';

      // Inject professional CSS styles to render Word HTML accurately
      tempDiv.innerHTML = `
        <style>
          h1 { font-size: 24px; font-weight: bold; margin-bottom: 12px; color: #111; }
          h2 { font-size: 20px; font-weight: bold; margin-top: 16px; margin-bottom: 10px; color: #222; }
          h3 { font-size: 16px; font-weight: bold; margin-top: 14px; margin-bottom: 8px; color: #333; }
          p { margin-bottom: 12px; word-wrap: break-word; }
          table { width: 100%; border-collapse: collapse; margin: 16px 0; }
          table, th, td { border: 1px solid #d1d5db; }
          th, td { padding: 8px 12px; text-align: left; }
          th { background-color: #f3f4f6; font-weight: bold; }
          img { max-width: 100%; height: auto; display: block; margin: 12px 0; }
          ul, ol { margin-left: 24px; margin-bottom: 12px; }
          li { margin-bottom: 4px; }
          b, strong { font-weight: bold; }
          i, em { font-style: italic; }
        </style>
        <div>${htmlContent}</div>
      `;

      document.body.appendChild(tempDiv);

      setLoadingText('Generating high-quality PDF document...');

      // Configure PDF Rendering Options
      const opt = {
        margin: [10, 10, 10, 10], // top, left, bottom, right in mm
        filename: wordFile.name.replace(/\.[^/.]+$/, '') + '.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      // Render to Blob PDF
      const pdfBlob = await html2pdf().set(opt).from(tempDiv).outputPdf('blob');
      const url = URL.createObjectURL(pdfBlob);

      setConvertedPdfUrl(url);
    } catch (error) {
      console.error('Word to PDF Conversion Error:', error);
      alert('Failed to convert Word file to PDF. Please ensure your file is in valid DOCX format.');
    } finally {
      if (tempDiv && document.body.contains(tempDiv)) {
        document.body.removeChild(tempDiv);
      }
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  // Download Converted PDF
  const downloadConvertedPdf = () => {
    if (!convertedPdfUrl || !wordFile) return;
    const a = document.createElement('a');
    a.href = convertedPdfUrl;
    const outputName = wordFile.name.replace(/\.[^/.]+$/, '') + '.pdf';
    a.download = outputName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const faqs = [
    {
      q: "How to convert Word to PDF online for free?",
      a: "Simply upload your Word document (.doc or .docx) to our tool, click 'Convert Word to PDF', and instantly download your formatted PDF document without registration or watermarks."
    },
    {
      q: "Can I convert MS Word to PDF on Mac, Windows, or Mobile?",
      a: "Yes! Our online converter functions inside any modern web browser across Windows, macOS, Android, and iOS devices."
    },
    {
      q: "Is my uploaded document private and secure?",
      a: "Absolutely. All processing occurs locally within your browser RAM. Your confidential documents are never uploaded to external cloud servers."
    },
    {
      q: "Will my Word document layout and fonts be preserved?",
      a: "Yes, our conversion engine parses headings, standard paragraphs, tables, lists, and inline styles to accurately replicate your Word file structure inside the generated PDF."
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
              <span>Convert Word to PDF Online Free</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Easily turn your DOC, DOCX, and MS Word documents into polished PDF files instantly on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        {wordFile && (
          <button 
            onClick={removeFile}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Remove File</span>
          </button>
        )}
      </div>

      {/* 2. DROPZONE / CONTROL STATE */}
      {!wordFile ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="bg-white dark:bg-white/[0.02] border-2 border-dashed border-violet-500/30 hover:border-violet-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-violet-50 dark:hover:bg-violet-950/10 group flex flex-col items-center justify-center gap-4 shadow-sm min-h-[260px]"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" 
            className="hidden" 
          />
          <div className="w-16 h-16 shrink-0 min-w-[64px] min-h-[64px] rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <UploadCloud className="w-8 h-8 shrink-0" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select Word Document or Drag & Drop</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Convert DOCX or MS Word to PDF file online with free high accuracy</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>Fast Word doc to PDF conversion with zero formatting loss</span>
          </div>
        </div>
      ) : (
        /* SELECTED FILE AND ACTION BAR */
        <div className="space-y-6">
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center border border-violet-500/20 shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-gray-900 dark:text-white truncate max-w-xs sm:max-w-md" title={wordFile.name}>
                    {wordFile.name}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{formatSize(wordFile.size)} • Word Document</p>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={removeFile}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 transition-all flex items-center justify-center gap-2 flex-1 sm:flex-initial"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                  <span>Change File</span>
                </button>

                <button
                  onClick={processConversion}
                  disabled={isProcessing}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20 flex-1 sm:flex-initial"
                >
                  <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>{isProcessing ? (loadingText || 'Converting...') : 'Convert Word to PDF'}</span>
                </button>
              </div>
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

          {/* SUCCESS DOWNLOAD CARD */}
          {convertedPdfUrl && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 p-6 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <FileCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-gray-900 dark:text-white">Word File Converted to PDF Successfully!</h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">Your PDF document is ready for instant download.</p>
                </div>
              </div>

              <button
                onClick={downloadConvertedPdf}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF File</span>
              </button>
            </div>
          )}

          {/* PROCESSING INDICATOR */}
          {isProcessing && (
            <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-8 rounded-2xl text-center space-y-3 shadow-sm">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-violet-600 dark:text-violet-400" />
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{loadingText}</p>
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
            key="tool-middle-horizontal-ad"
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
            Fast & Reliable <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">Word to PDF Converter Online</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Need to <strong>convert word to pdf</strong> quickly without losing formatting? Our free <strong>word to pdf converter</strong> transforms your <strong>word file to pdf</strong> in seconds. Whether you are using <strong>ms word to pdf</strong> formats like DOC or DOCX, our <strong>word to pdf converter online free</strong> ensures crystal-clear output for all your <strong>word document convert to pdf</strong> needs.
          </p>
        </div>

        {/* HOW TO CONVERT GUIDE */}
        <div className="space-y-6 max-w-6xl mx-auto">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center">
            How to Word to PDF: 3 Easy Steps to Convert Word File to PDF
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-base">
                1
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Upload Word File</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Choose your <strong>word doc to pdf</strong> candidate by clicking select or dropping your file into our <strong>word to pdf free</strong> conversion tool.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-pink-500/10 text-pink-600 dark:text-pink-400 flex items-center justify-center font-bold text-base">
                2
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Convert to PDF Online</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click <strong>word convert to pdf</strong>. Our intelligent rendering engine processes your <strong>word file to pdf converter</strong> request instantly.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-base">
                3
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Download PDF Document</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Get your newly formatted <strong>word to pdf file</strong> ready for download, print, or sharing across any device.
              </p>
            </div>
          </div>
        </div>

        {/* FEATURES & ADVANTAGES GRID */}
        <div className="space-y-6 max-w-6xl mx-auto">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center">
            Why Use Our Word to PDF Online Free Converter Tool?
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Privacy & Security</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Your <strong>word document convert to pdf</strong> tasks remain private. Files are processed locally inside browser RAM.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Zap className="w-6 h-6 text-amber-500" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Lightning Fast</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Instant browser-based parsing eliminates upload delays for seamless Word to PDF creation.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Preserves Formatting</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Retains headings, tables, margins, text styles, and image layouts accurately in the output PDF.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Unlimited Access</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                No software installation or account sign-ups needed. Enjoy 100% free unlimited conversions.
              </p>
            </div>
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
              Frequently Asked Questions (FAQs)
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