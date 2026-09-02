'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { 
  Unlock, FileText, Trash2, ArrowLeft, Sparkles, 
  RefreshCw, CheckCircle, Shield, Key, AlertCircle, 
  Eye, EyeOff, Download, Zap, HelpCircle, Layers, Clock, ChevronDown 
} from 'lucide-react';
import AdBanner from '@/components/AdBanner';

// 🔴 AD SLOTS FOR THIS TOOL
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false; // Live production par true karein

interface PdfFileItem {
  file: File;
  name: string;
  size: number;
}

export default function UnlockPdfClient() {
  const [selectedFile, setSelectedFile] = useState<PdfFileItem | null>(null);
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [unlockedPdfUrl, setUnlockedPdfUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Load PDF-Lib dynamically
  const loadPdfLib = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).PDFLib) return resolve((window as any).PDFLib);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
      script.onload = () => resolve((window as any).PDFLib);
      script.onerror = () => reject(new Error('Failed to load PDF processing engine.'));
      document.body.appendChild(script);
    });
  };

  // Load PDF.js for fallback decryption (handles modern AES-256 / complex protected PDFs)
  const loadPdfJs = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).pdfjsLib) return resolve((window as any).pdfjsLib);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.onload = () => {
        const pdfjs = (window as any).pdfjsLib;
        pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve(pdfjs);
      };
      script.onerror = () => reject(new Error('Failed to load PDF decryption helper.'));
      document.body.appendChild(script);
    });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;

    const file = e.target.files[0];
    if (file.type !== 'application/pdf') {
      alert('Please select a valid PDF file.');
      return;
    }

    setSelectedFile({
      file,
      name: file.name,
      size: file.size,
    });
    setUnlockedPdfUrl(null);
    setErrorMessage(null);
    setPassword('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUnlockPdf = async () => {
    if (!selectedFile) return;

    setErrorMessage(null);
    setIsProcessing(true);
    setLoadingText('Decrypting and removing PDF restrictions...');

    try {
      const { PDFDocument } = await loadPdfLib();
      const arrayBuffer = await selectedFile.file.arrayBuffer();

      let unlockedBytes: Uint8Array | null = null;

      // Strategy 1: Direct Decryption with pdf-lib
      try {
        const pdfDoc = await PDFDocument.load(arrayBuffer, { password: password || '' });
        const unlockedPdf = await PDFDocument.create();
        const pageIndices = pdfDoc.getPageIndices();
        const copiedPages = await unlockedPdf.copyPages(pdfDoc, pageIndices);

        for (const page of copiedPages) {
          unlockedPdf.addPage(page);
        }
        unlockedBytes = await unlockedPdf.save();
      } catch (firstErr: any) {
        const errStr = (firstErr?.message || '').toLowerCase();
        if (errStr.includes('password') && !password) {
          throw new Error('This PDF is password protected. Please enter the password below.');
        }

        // Strategy 2: High-Compatibility Fallback via pdf.js rendering
        setLoadingText('Unlocking complex encrypted PDF pages...');
        try {
          const pdfjs = await loadPdfJs();
          const loadingTask = pdfjs.getDocument({
            data: new Uint8Array(arrayBuffer),
            password: password || '',
          });

          const pdf = await loadingTask.promise;
          const newPdfDoc = await PDFDocument.create();

          for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            setLoadingText(`Processing page ${pageNum} of ${pdf.numPages}...`);
            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale: 2.0 });

            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            if (context) {
              await page.render({ canvasContext: context, viewport }).promise;
              const imgDataUrl = canvas.toDataURL('image/png');
              const pngImage = await newPdfDoc.embedPng(imgDataUrl);

              const newPage = newPdfDoc.addPage([viewport.width / 2, viewport.height / 2]);
              newPage.drawImage(pngImage, {
                x: 0,
                y: 0,
                width: viewport.width / 2,
                height: viewport.height / 2,
              });
            }
          }
          unlockedBytes = await newPdfDoc.save();
        } catch (fallbackErr: any) {
          const fbMsg = (fallbackErr?.message || '').toLowerCase();
          if (fbMsg.includes('password') || fbMsg.includes('incorrect') || fbMsg.includes('code 1')) {
            throw new Error('Incorrect password! Please enter the correct password for this PDF.');
          }
          throw new Error('Could not decrypt the PDF. Please verify the password and try again.');
        }
      }

      if (unlockedBytes) {
        const blob = new Blob([unlockedBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        setUnlockedPdfUrl(url);
      }
    } catch (error: any) {
      console.error('Unlock error:', error);
      setErrorMessage(error.message || 'Failed to unlock PDF. Please check the password.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  const downloadUnlockedPdf = () => {
    if (!unlockedPdfUrl || !selectedFile) return;
    const a = document.createElement('a');
    a.href = unlockedPdfUrl;
    a.download = `Unlocked_${selectedFile.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setUnlockedPdfUrl(null);
    setErrorMessage(null);
    setPassword('');
  };

  const faqs = [
    {
      q: "Is PDF password removal completely free on ilovefiles?",
      a: "Yes, our online PDF password remover is 100% free with unlimited access. No account registration, hidden fees, or daily file limits."
    },
    {
      q: "Can I unlock password protected PDF files without password?",
      a: "If the document only has Owner Restrictions (such as printing, copying, or editing locks), our tool removes them instantly without requiring a password. If it has a User Password (open lock), you must provide the password once to decrypt it permanently."
    },
    {
      q: "Are my sensitive PDF files safe during decryption?",
      a: "Absolutely! All decryption occurs locally inside your browser memory (RAM) via JavaScript WebAssembly. Your documents are never uploaded to any cloud server."
    },
    {
      q: "Can I remove passwords from e-Aadhaar and bank statements?",
      a: "Yes! Upload your e-Aadhaar or bank statement, enter the password once, and click unlock. You can download a permanent password-free version for easy sharing and printing."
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
              <span>Unlock PDF File Online Free</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Remove PDF password, restrictions, and security online instantly on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        {selectedFile && (
          <button 
            onClick={clearSelectedFile}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Remove File</span>
          </button>
        )}
      </div>

      {/* 2. DROPZONE OR CONTROL STATE */}
      {!selectedFile ? (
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
            <Unlock className="w-8 h-8 shrink-0" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag Protected PDF File</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Upload e-Aadhaar PDF, bank statements, or password protected PDF documents</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free & Secure browser processing — No uploads needed</span>
          </div>
        </div>
      ) : (
        /* PASSWORD INPUT & UNLOCK CONTROLS */
        <div className="space-y-6">
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-gray-200 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-xs sm:max-w-md">
                    {selectedFile.name}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{formatSize(selectedFile.size)}</p>
                </div>
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-white/10 transition-all"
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

            {/* PASSWORD INPUT CONTAINER */}
            <div className="max-w-md space-y-2">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                <Key className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span>Enter PDF Password (If required)</span>
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="e.g. e-Aadhaar / Bank Statement Password"
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-black/40 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-sm focus:outline-none focus:border-violet-500 transition-all pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[12px] text-gray-500 dark:text-gray-400 leading-relaxed font-normal">
                Note: Owner-restricted PDFs require no password. User-encrypted PDFs (like bank statements or e-Aadhaar) require correct initial password to decrypt permanently.
              </p>
            </div>

            {/* ERROR ALERT */}
            {errorMessage && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              onClick={handleUnlockPdf}
              disabled={isProcessing}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20 w-full sm:w-auto cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
              <span>{isProcessing ? loadingText : 'Unlock PDF & Remove Password'}</span>
            </button>
          </div>

          {/* AD SLOT 1: BELOW CONTROLS */}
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
          {unlockedPdfUrl && (
            <div className="p-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 dark:bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">PDF Password Removed Successfully!</h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">Your unlocked PDF file is ready for instant download without restrictions.</p>
                </div>
              </div>

              <button
                onClick={downloadUnlockedPdf}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/30 self-start sm:self-auto cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Unlocked PDF</span>
              </button>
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
      <div className="mt-40 pt-12 border-t border-gray-200 dark:border-white/10 space-y-12">
        {/* SEO HERO SECTION */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Fast, Free & Secure <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">PDF Password Remover Online</span>
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Perform <strong>pdf password remove online free</strong> instantly without downloading heavy software. Whether you need an <strong>e-aadhaar pdf password remove</strong> tool, <strong>bank statement pdf password remove</strong> solution, or standard <strong>pdf protect password remove</strong> utility, our browser-based engine removes printing, copying, and password restrictions in seconds.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Client Privacy</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Processed locally inside browser memory without uploading sensitive files to servers.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Instant Speed</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              High-performance WebAssembly engine decrypts documents in milliseconds.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Key className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">e-Aadhaar & Bank Files</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Optimized for e-Aadhaar verification and bank statement decryption workflows.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Unlimited Usage</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              No daily limits, account signups, or annoying watermarks on unlocked PDFs.
            </p>
          </div>
        </div>

        {/* HOW TO REMOVE PDF PASSWORD */}
        <div className="space-y-6 pt-4">
          <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white text-center">
            How to Remove PDF Password in 3 Easy Steps
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-extrabold text-base border border-violet-500/20">
                1
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Upload Protected PDF</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click Select File or drop your document into the box. Works seamlessly on both mobile and PC.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-pink-500/10 text-pink-600 dark:text-pink-400 flex items-center justify-center font-extrabold text-base border border-pink-500/20">
                2
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Enter Password & Decrypt</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Enter your document key for initial password decryption. Owner-restricted PDFs require no password.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-extrabold text-base border border-emerald-500/20">
                3
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Download Unlocked File</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Hit download to save a fresh password-free PDF that opens directly anywhere without prompting again.
              </p>
            </div>
          </div>
        </div>

        {/* Accordion FAQ Section */}
        <div className="space-y-8 max-w-4xl mx-auto pt-6">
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