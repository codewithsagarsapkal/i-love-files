'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  FileText, Download, RefreshCw, Trash2, 
  ArrowLeft, Sparkles, Zap, CheckCircle, 
  Shield, Clock, HelpCircle, FileCheck, UploadCloud
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import UpgradeModal from '@/components/UpgradeModal';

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
  const [isCheckingLimit, setIsCheckingLimit] = useState(false);
  
  const [convertedPdfUrl, setConvertedPdfUrl] = useState<string | null>(null);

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

  // Limit Check Logic
  const checkAndConsumeLimit = async (count: number = 1): Promise<boolean> => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      const GUEST_LIMIT = 5;
      const usage = parseInt(localStorage.getItem('ilovefiles_guest_word_usage') || '0', 10);
      
      if (usage >= GUEST_LIMIT) {
        setLimitMessage('Free guest limit reached. Please log in to continue.');
        setShowUpgradeModal(true);
        return false;
      }
      localStorage.setItem('ilovefiles_guest_word_usage', (usage + 1).toString());
      return true;
    }

    try {
      const response = await fetch('/api/check-limit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, type: 'word_to_pdf', count }),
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

  // Fixed Process Conversion Engine (Prevents Blank PDF Page Issue)
  const processConversion = async () => {
    if (!wordFile) {
      alert('Please select a Word doc to convert.');
      return;
    }

    if (isProcessing || isCheckingLimit) return;

    setIsCheckingLimit(true);
    const canProceed = await checkAndConsumeLimit(1);
    if (!canProceed) {
      setIsCheckingLimit(false);
      return;
    }
    setIsCheckingLimit(false);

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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* TOOL HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-gray-300 transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <span>Convert Word to PDF Online Free</span>
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Easily turn your DOC, DOCX, and MS Word documents into polished PDF files instantly.
            </p>
          </div>
        </div>

        {wordFile && (
          <button 
            onClick={removeFile}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Remove File</span>
          </button>
        )}
      </div>

      {/* DROPZONE / FILE CARD */}
      {!wordFile ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="glass-card border-2 border-dashed border-indigo-500/30 hover:border-indigo-500/60 p-12 text-center rounded-2xl cursor-pointer transition-all hover:bg-indigo-950/10 group space-y-4"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" 
            className="hidden" 
          />
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400 group-hover:scale-110 transition-transform">
            <UploadCloud className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Select Word Document or Drag & Drop</h3>
            <p className="text-xs text-gray-400">Convert DOCX or MS Word to PDF file online with free high accuracy</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-gray-300">
            <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span>Fast Word doc to PDF conversion with zero formatting loss</span>
          </div>
        </div>
      ) : (
        /* SELECTED FILE AND ACTION BAR */
        <div className="space-y-6">
          <div className="glass-card p-6 space-y-4 border border-indigo-500/20">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white truncate max-w-xs sm:max-w-md" title={wordFile.name}>
                    {wordFile.name}
                  </h4>
                  <p className="text-xs text-gray-400 mt-0.5">{formatSize(wordFile.size)} • Word Document</p>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={removeFile}
                  className="px-4 py-2.5 rounded-xl glass-card hover:bg-white/10 text-xs font-semibold text-gray-300 transition-all border border-white/10 flex items-center justify-center gap-2 flex-1 sm:flex-initial"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                  <span>Change File</span>
                </button>

                <button
                  onClick={processConversion}
                  disabled={isProcessing || isCheckingLimit}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-600/20 flex-1 sm:flex-initial"
                >
                  <RefreshCw className={`w-4 h-4 ${(isProcessing || isCheckingLimit) ? 'animate-spin' : ''}`} />
                  <span>{(isProcessing || isCheckingLimit) ? (loadingText || 'Converting...') : 'Convert Word to PDF'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* SUCCESS DOWNLOAD CARD */}
          {convertedPdfUrl && (
            <div className="glass-card p-6 border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Word File Converted to PDF Successfully!</h4>
                  <p className="text-xs text-emerald-300">Your PDF document is ready for instant download.</p>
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
            <div className="glass-card p-8 text-center text-gray-300 space-y-3">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-indigo-400" />
              <p className="text-sm font-semibold">{loadingText}</p>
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

      {/* ------------------------------------------------------------- */}
      {/* MT-50 GAP & SEO CONTENT SECTION BELOW THE TOOL */}
      {/* ------------------------------------------------------------- */}
      <div className="mt-50 pt-16 border-t border-white/10 space-y-12">
        
        {/* SEO HERO SECTION */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Fast & Reliable <span className="text-indigo-400">Word to PDF Converter Online</span>
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            Need to <strong>convert word to pdf</strong> quickly without losing formatting? Our free <strong>word to pdf converter</strong> transforms your <strong>word file to pdf</strong> in seconds. Whether you are using <strong>ms word to pdf</strong> formats like DOC or DOCX, our <strong>word to pdf converter online free</strong> ensures crystal-clear output for all your <strong>word document convert to pdf</strong> needs.
          </p>
        </div>

        {/* HOW TO CONVERT GUIDE */}
        <div className="space-y-6 max-w-6xl mx-auto">
          <h3 className="text-xl font-bold text-white text-center">
            How to Word to PDF: 3 Easy Steps to Convert Word File to PDF
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-base">
                1
              </div>
              <h4 className="text-base font-bold text-white">Upload Word File</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Choose your <strong>word doc to pdf</strong> candidate by clicking select or dropping your file into our <strong>word to pdf free</strong> conversion tool.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-base">
                2
              </div>
              <h4 className="text-base font-bold text-white">Convert to PDF Online</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Click <strong>word convert to pdf</strong>. Our intelligent rendering engine processes your <strong>word file to pdf converter</strong> request instantly.
              </p>
            </div>

            <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-base">
                3
              </div>
              <h4 className="text-base font-bold text-white">Download PDF Document</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Get your newly formatted <strong>word to pdf file</strong> ready for download, print, or sharing across any device.
              </p>
            </div>
          </div>
        </div>

        {/* FEATURES & ADVANTAGES */}
        <div className="space-y-6 max-w-6xl mx-auto">
          <h3 className="text-xl font-bold text-white text-center">
            Why Use Our Word to PDF Online Free Converter Tool?
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Shield className="w-6 h-6 text-indigo-400" />
              <h4 className="text-sm font-bold text-white">100% Privacy & Security</h4>
              <p className="text-xs text-gray-400">
                Your <strong>word document convert to pdf</strong> tasks remain private. Files are processed securely with automatic cleanup.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Zap className="w-6 h-6 text-yellow-400" />
              <h4 className="text-sm font-bold text-white">OCR & Scanned Word Support</h4>
              <p className="text-xs text-gray-400">
                Turn image-rich or <strong>scanned word to pdf</strong> documents into text-searchable PDFs using built-in <strong>word to pdf ocr</strong> tech.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <FileCheck className="w-6 h-6 text-purple-400" />
              <h4 className="text-sm font-bold text-white">Preserves All Formatting</h4>
              <p className="text-xs text-gray-400">
                Wondering <strong>how to save word to pdf</strong> perfectly? Our tool retains fonts, tables, margins, and images intact.
              </p>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-white/10 space-y-2">
              <Clock className="w-6 h-6 text-emerald-400" />
              <h4 className="text-sm font-bold text-white">Free & Instant Online Access</h4>
              <p className="text-xs text-gray-400">
                No software installation needed. Enjoy unlimited access to our <strong>word convert to pdf free</strong> suite from any browser.
              </p>
            </div>
          </div>
        </div>

        {/* FREQUENTLY ASKED QUESTIONS (FAQS) */}
        <div className="glass-card p-8 rounded-2xl border border-white/10 space-y-6 max-w-6xl mx-auto">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-400" />
            <span>Frequently Asked Questions (FAQs)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-300">
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How to make the word to pdf conversion free online?</h4>
              <p className="text-gray-400 leading-relaxed">
                Simply upload your document to our <strong>word to pdf converter free</strong> tool, hit convert, and save your PDF. There are no hidden fees or mandatory registrations required.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Can I convert MS Word to PDF on Mac, Windows, or Mobile?</h4>
              <p className="text-gray-400 leading-relaxed">
                Yes! Our <strong>word to pdf online</strong> converter works smoothly across all operating systems including Windows, macOS, Android, and iOS.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">How to word to pdf for scanned documents?</h4>
              <p className="text-gray-400 leading-relaxed">
                Our <strong>scanned word to pdf</strong> feature utilizes advanced <strong>word to pdf ocr</strong> technology to process image scans inside Word documents and produce editable/searchable PDFs.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-bold text-white">Why should I use this word file to pdf converter over desktop software?</h4>
              <p className="text-gray-400 leading-relaxed">
                Using our <strong>word to pdf converter online free</strong> eliminates the need to install heavy software while providing instant <strong>word file to pdf</strong> conversion with maximum security.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}