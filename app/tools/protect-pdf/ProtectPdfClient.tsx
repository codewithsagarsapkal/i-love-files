'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  Download, Trash2, ArrowLeft, Sparkles, FileText, Zap, CheckCircle,
  Lock, Eye, EyeOff, ShieldCheck, Key, ChevronLeft, ChevronRight, Wand2, HelpCircle, ChevronDown, Shield, Clock, Layers
} from 'lucide-react';
import { encryptPDF } from '@pdfsmaller/pdf-encrypt';
import AdBanner from '@/components/AdBanner';

// 🔴 AD SLOTS FOR THIS TOOL
const AD_SLOTS = {
  ACTION_BANNER: '8432264569',
  MIDDLE_BANNER: '3076101302',
};

const SHOW_ADS = false; // Live production par true karein

export default function ProtectPdfClient() {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Password States
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  
  const [protectedPdfUrl, setProtectedPdfUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Format File Size
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Dynamic Loader for Preview
  const loadPdfJs = (): Promise<any> => {
    return new Promise((resolve, reject) => {
      if ((window as any).pdfjsLib) return resolve((window as any).pdfjsLib);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.onload = () => {
        const pdfjsLib = (window as any).pdfjsLib;
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve(pdfjsLib);
      };
      script.onerror = () => reject(new Error('Failed to load PDF preview engine.'));
      document.body.appendChild(script);
    });
  };

  // Render Current Page Canvas Preview
  const renderPageCanvas = async (pageNum: number) => {
    if (!file) return;
    try {
      const pdfjsLib = await loadPdfJs();
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const page = await pdf.getPage(pageNum);

      const viewport = page.getViewport({ scale: 0.75 });
      const canvas = canvasRef.current;
      if (!canvas) return;

      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      if (context) {
        await page.render({ canvasContext: context, viewport }).promise;
      }
    } catch (err) {
      console.error('Canvas preview error:', err);
    }
  };

  // Auto Render Canvas on file load, page change, or totalPages update
  useEffect(() => {
    if (file && totalPages > 0) {
      renderPageCanvas(currentPage);
    }
  }, [file, currentPage, totalPages]);

  // Handle PDF Selection
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile || selectedFile.type !== 'application/pdf') {
      alert('Please upload a valid PDF file.');
      return;
    }

    setFile(selectedFile);
    setProtectedPdfUrl(null);
    setPassword('');
    setConfirmPassword('');
    setIsProcessing(true);
    setLoadingText('Rendering PDF preview...');

    try {
      const pdfjsLib = await loadPdfJs();
      const arrayBuffer = await selectedFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

      setTotalPages(pdf.numPages);
      setCurrentPage(1);
    } catch (error) {
      console.error('Error loading PDF:', error);
      alert('Failed to read PDF pages.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  // Password Strength Checker
  const getPasswordStrength = () => {
    if (!password) return { text: '', color: '', score: 0 };
    if (password.length < 4) return { text: 'Weak', color: 'text-red-500 dark:text-red-400', score: 1 };
    
    let score = 1;
    if (password.length >= 6) score++;
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) return { text: 'Fair', color: 'text-amber-500 dark:text-yellow-400', score: 2 };
    if (score === 3) return { text: 'Good', color: 'text-emerald-600 dark:text-emerald-400', score: 3 };
    return { text: 'Strong', color: 'text-violet-600 dark:text-violet-400', score: 4 };
  };

  const strength = getPasswordStrength();

  // Suggest Strong Password Generator
  const generateSuggestedPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let generated = '';
    for (let i = 0; i < 12; i++) {
      generated += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(generated);
    setConfirmPassword(generated);
    setShowPassword(true);
  };

  // Process PDF Protection
  const processProtectPdf = async () => {
    if (!file) return;

    if (!password) {
      alert('Please enter a password for protection.');
      return;
    }

    if (password !== confirmPassword) {
      alert('Passwords do not match. Please re-check.');
      return;
    }

    if (isProcessing) return;

    setIsProcessing(true);
    setLoadingText('Encrypting PDF document...');
    setProtectedPdfUrl(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfBytes = new Uint8Array(arrayBuffer);

      // Encrypt PDF using @pdfsmaller/pdf-encrypt
      const encryptedPdfBytes = await encryptPDF(pdfBytes, password, {
        ownerPassword: password,
      });

      const blob = new Blob([encryptedPdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      setProtectedPdfUrl(url);
    } catch (error) {
      console.error('Encryption error:', error);
      alert('Failed to protect PDF file. Please try again.');
    } finally {
      setIsProcessing(false);
      setLoadingText('');
    }
  };

  // Clear All
  const clearAll = () => {
    setFile(null);
    setTotalPages(0);
    setCurrentPage(1);
    setPassword('');
    setConfirmPassword('');
    setProtectedPdfUrl(null);
  };

  // Trigger Download
  const downloadResult = () => {
    if (!protectedPdfUrl) return;
    const baseName = file?.name.replace(/\.[^/.]+$/, '') || 'document';
    const a = document.createElement('a');
    a.href = protectedPdfUrl;
    a.download = `${baseName}_protected.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const faqs = [
    {
      q: "How to password protect pdf file easily?",
      a: "Simply upload your document, choose a strong secret key or click 'Suggest Password', re-enter it, and click 'Protect PDF'. You will receive a fully encrypted protected pdf file in seconds."
    },
    {
      q: "Can someone perform protected pdf unlock without password?",
      a: "No standard tool can execute a protected pdf unlock without password if robust AES encryption was applied. To unpassword protect pdf or turn a protected pdf to unprotected state, valid authorization via the original key is necessary."
    },
    {
      q: "How do I remove password protect pdf later?",
      a: "If you know the password, you can use a protection remover pdf or unlock tool to remove password protect pdf restrictions and save an open version."
    },
    {
      q: "Is password protect pdf free on this platform?",
      a: "Yes, our password protect pdf free utility allows you to secure documents without subscription charges, registration software, or hidden fees."
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-gray-900 dark:text-gray-100">
      
      {/* 1. HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="p-2.5 rounded-xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 hover:border-violet-500/50 text-gray-700 dark:text-gray-300 transition-all shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <span>Protect PDF Online Free</span>
              <Sparkles className="w-5 h-5 text-violet-500" />
            </h1>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 mt-1 font-normal">
              Protect PDF file with password encryption to prevent unauthorized editing and copying on <span className="text-violet-600 dark:text-violet-400 font-semibold">ilovefiles</span>.
            </p>
          </div>
        </div>

        {file && (
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-500/20 transition-all self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear File</span>
          </button>
        )}
      </div>

      {/* 2. DROPZONE OR TOOL CONTROL */}
      {!file ? (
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
            <Lock className="w-8 h-8 shrink-0" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Select or Drag & Drop a PDF File</h3>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 font-normal">Protect PDF document with high-security AES encryption</p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs text-gray-700 dark:text-gray-300">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
            <span>100% Free & Secure local browser encryption – password protect PDF free</span>
          </div>
        </div>
      ) : (
        /* PROTECT SECTION WITH EQUAL HEIGHT PREVIEW & SETTINGS */
        <div className="space-y-6">
          
          {/* FILE INFO BAR */}
          <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-4 sm:p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate max-w-[250px] sm:max-w-md">
                  {file.name}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">{formatSize(file.size)} • {totalPages} Pages</p>
              </div>
            </div>

            <button
              onClick={processProtectPdf}
              disabled={isProcessing || !password || password !== confirmPassword}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-bold hover:opacity-90 transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-violet-600/20 w-full sm:w-auto justify-center"
            >
              <Lock className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
              <span>{isProcessing ? (loadingText || 'Processing...') : 'Protect PDF'}</span>
            </button>
          </div>

          {/* AD SLOT 1: BELOW CONTROLS */}
          {SHOW_ADS && (
            <div className="w-full flex flex-col items-center justify-center">
              <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
                Advertisement
              </div>
              <AdBanner
                key="protect-pdf-action-ad"
                slotId={AD_SLOTS.ACTION_BANNER}
                className="w-full h-[90px] sm:h-[120px]"
                format="horizontal"
              />
            </div>
          )}

          {/* SUCCESS DOWNLOAD CARD */}
          {protectedPdfUrl && (
            <div className="p-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">PDF Encrypted Successfully!</h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">Your password-protected PDF file is ready to download.</p>
                </div>
              </div>

              <button
                onClick={downloadResult}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500 transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20 self-start sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Download Protected PDF</span>
              </button>
            </div>
          )}

          {/* TWO COLUMN GRID: EQUAL HEIGHT MATCHING */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* LEFT COLUMN: PASSWORD & SECURITY GUIDANCE */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              
              {/* PASSWORD SETUP CARD */}
              <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-white/10">
                  <div className="flex items-center gap-2.5">
                    <Key className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">Set File Password</h3>
                  </div>
                  <button
                    type="button"
                    onClick={generateSuggestedPassword}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/30 hover:bg-violet-500/20 text-violet-600 dark:text-violet-300 text-[11px] font-semibold transition-all"
                  >
                    <Wand2 className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                    <span>Suggest Password</span>
                  </button>
                </div>

                {/* PASSWORD INPUT */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Enter Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Type a strong password..."
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-gray-50 dark:bg-black/30 border border-gray-200 dark:border-white/10 text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* STRENGTH INDICATOR */}
                  {password && (
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <span className="text-gray-500 dark:text-gray-400">Password Strength:</span>
                      <span className={`font-bold ${strength.color}`}>{strength.text}</span>
                    </div>
                  )}
                </div>

                {/* CONFIRM PASSWORD INPUT */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Repeat Password</label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter same password..."
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-black/30 border text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none transition-all ${
                      confirmPassword && password !== confirmPassword 
                        ? 'border-red-500' 
                        : 'border-gray-200 dark:border-white/10 focus:border-violet-500'
                    }`}
                  />
                  {confirmPassword && password !== confirmPassword && (
                    <p className="text-[11px] text-red-500 font-medium">Passwords do not match!</p>
                  )}
                </div>
              </div>

              {/* SECURITY GUIDANCE CARD */}
              <div className="bg-white dark:bg-white/[0.03] border border-violet-500/20 p-6 rounded-2xl shadow-sm bg-violet-50/30 dark:bg-violet-950/10 flex-1 flex flex-col justify-center space-y-4">
                <div className="flex items-center gap-2.5 text-violet-600 dark:text-violet-400">
                  <ShieldCheck className="w-5 h-5" />
                  <h4 className="text-xs font-bold uppercase tracking-wider">
                    Important Password & Security Guidance
                  </h4>
                </div>

                <ul className="space-y-3 text-xs text-gray-600 dark:text-gray-300">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">1</span>
                    <span><strong>Keep Your Password Safe:</strong> Standard PDF encryption uses AES algorithms. If lost, protected PDF password recovery without original key is impossible.</span>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">2</span>
                    <span><strong>Prevent Copying & Editing:</strong> Applying password protect PDF online locks contents, protecting PDF from copying and editing without authorized access.</span>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">3</span>
                    <span><strong>Universal Compatibility:</strong> Works seamlessly across Adobe Acrobat password protect PDF readers, Google Chrome, Foxit, and mobile PDF viewers.</span>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">4</span>
                    <span><strong>100% Client-Side Privacy:</strong> Encryption runs in your browser. Files are never uploaded to servers, making it safer than conventional options.</span>
                  </li>
                </ul>
              </div>

            </div>

            {/* RIGHT COLUMN: LIVE PDF PREVIEW (MATCHING HEIGHT) */}
            <div className="lg:col-span-5 flex flex-col">
              <div className="bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 p-6 rounded-2xl shadow-sm h-full flex flex-col justify-between space-y-4">
                
                {/* PREVIEW HEADER */}
                <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-white/10">
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-300">Document Preview</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:border-violet-500/40 text-gray-700 dark:text-gray-300 disabled:opacity-30 transition-all"
                      title="Previous Page"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <span className="text-[11px] font-bold text-gray-900 dark:text-white">
                      {currentPage} / {totalPages}
                    </span>

                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="p-1 rounded-lg bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:border-violet-500/40 text-gray-700 dark:text-gray-300 disabled:opacity-30 transition-all"
                      title="Next Page"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* CANVAS PREVIEW DISPLAY */}
                <div className="w-full h-full min-h-[350px] bg-gray-100 dark:bg-black/40 rounded-xl border border-gray-200 dark:border-white/10 flex items-center justify-center p-2 overflow-auto my-auto">
                  <canvas ref={canvasRef} className="max-w-full max-h-[420px] rounded shadow-md border border-gray-200 dark:border-white/5 object-contain" />
                </div>

              </div>
            </div>

          </div>

        </div>
      )}

      {/* AD SLOT 2: MIDDLE HORIZONTAL AD */}
      {SHOW_ADS && (
        <div className="w-full flex flex-col items-center justify-center my-6">
          <div className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider text-center mb-1 font-semibold">
            Advertisement
          </div>
          <AdBanner
            key="protect-pdf-middle-ad"
            slotId={AD_SLOTS.MIDDLE_BANNER}
            className="w-full h-[90px] sm:h-[120px]"
            format="horizontal"
          />
        </div>
      )}

      {/* 3. SEO & INFORMATIONAL CONTENT SECTION BELOW TOOL */}
      <div className="mt-40 pt-8 border-t border-gray-200 dark:border-white/10 space-y-12">
        
        {/* SEO HERO SECTION */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            How to <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-pink-600 dark:from-violet-400 dark:to-pink-400">Password Protect PDF File</span> Online Free
          </h2>
          <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            Searching for a fast and secure way to <strong>protect pdf</strong> documents? Our free online <strong>protector pdf</strong> tool helps you <strong>protect pdf with password</strong> directly inside your web browser. Prevent unauthorized access, stop editing, and lock confidential text seamlessly with bank-grade encryption.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Shield className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Private</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Encrypted locally inside browser RAM without uploading.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Zap className="w-6 h-6 text-amber-500" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">Instant Encryption</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Fast client-side encryption powered by WebAssembly.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Layers className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">AES Security</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              Industry standard protection against unauthorized edits.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
            <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-base font-bold text-gray-900 dark:text-white">100% Free</h4>
            <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
              No daily limits, account signups, or subscriptions.
            </p>
          </div>
        </div>

        {/* HOW TO USE STEPS */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center">
            3 Simple Steps to Password Protect PDF Document
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold text-base">
                1
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Upload Your PDF File</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click upload or drag & drop your document into the file dropzone. Works with legal forms, books, official acts, or legislative drafts.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-pink-500/10 text-pink-600 dark:text-pink-400 flex items-center justify-center font-bold text-base">
                2
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Set or Generate Password</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Enter your desired secret password or click <strong>Suggest Password</strong> to automatically create a strong 12-character security key. Re-enter it to confirm matching.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-3 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-base">
                3
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Encrypt & Download</h4>
              <p className="text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
                Click <strong>Protect PDF</strong> to process your document. Your new <strong>protected pdf</strong> file will be instantly ready for download free of cost.
              </p>
            </div>
          </div>
        </div>

        {/* DETAILED COMPARISON & SECURITY BENEFITS */}
        <div className="p-8 rounded-2xl bg-white dark:bg-white/[0.03] border border-gray-200/90 dark:border-white/5 space-y-6 shadow-sm">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Why Use Our Tool Over Adobe Acrobat Password Protect PDF or iLovePDF?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[15px] text-gray-600 dark:text-gray-400 leading-relaxed font-normal">
            <div className="space-y-3">
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Client-Side Browser Privacy</h4>
              <p>
                Traditional tools like <strong>ilovepdf protect pdf</strong> or cloud file converters upload your sensitive PDFs to remote servers. Our client-side engine lets you <strong>password protect pdf online</strong> without uploading a single byte to external servers.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-base font-bold text-gray-900 dark:text-white">Comprehensive Copy & Edit Protection</h4>
              <p>
                Easily <strong>protect pdf from editing</strong> and <strong>protect pdf from copying</strong>. Whether you need to <strong>protect pdf file with password</strong> for work, legal, or personal security, our solution locks permissions effectively.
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